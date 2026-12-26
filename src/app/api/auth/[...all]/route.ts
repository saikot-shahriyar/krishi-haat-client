import { NextRequest, NextResponse } from "next/server";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

function getBackendBaseUrl(): string {
  const raw =
    process.env.API_PROXY_TARGET?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://localhost:5000";
  return raw.replace(/\/$/, "");
}

function getFrontendOrigin(request: NextRequest): string {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedProto && forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  // Prefer explicit public site URL when configured (stable in production).
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  return request.nextUrl.origin;
}

function buildBackendUrl(request: NextRequest, pathSegments: string[]): URL {
  const backendBase = getBackendBaseUrl();
  const frontendOrigin = getFrontendOrigin(request);
  const authPath = ["api", "auth", ...pathSegments]
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  const target = new URL(`${backendBase}/${authPath}`);

  // Preserve query string.
  target.search = request.nextUrl.search;

  // Normalize redirect_uri if it points to the frontend origin (can happen when
  // we rewrote social sign-in URLs so OAuth comes back through this proxy).
  const redirectUri = target.searchParams.get("redirect_uri");
  if (redirectUri && redirectUri.startsWith(frontendOrigin)) {
    target.searchParams.set(
      "redirect_uri",
      redirectUri.replace(frontendOrigin, backendBase),
    );
  }

  return target;
}

function filterRequestHeaders(request: NextRequest, backendUrl: URL): Headers {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lower)) return;
    // Let fetch negotiate encoding; we forward the decoded body as-is.
    if (lower === "accept-encoding") return;
    headers.set(key, value);
  });

  // Ensure backend sees its own host.
  headers.set("host", backendUrl.host);

  // Preserve caller IP context when available.
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    headers.set("x-forwarded-for", forwardedFor);
  }

  return headers;
}

function rewriteLocationHeader(
  location: string,
  backendBase: string,
  frontendOrigin: string,
): string {
  if (location.startsWith(backendBase)) {
    return `${frontendOrigin}${location.slice(backendBase.length)}`;
  }
  return location;
}

function sanitizeSetCookie(cookie: string): string {
  // Ensure cookies are host-only for the frontend domain by removing any Domain
  // attribute that may point at the backend.
  return cookie.replace(/;\s*domain=[^;]*/gi, "");
}

function rewriteJsonRedirectUrls(
  bodyText: string,
  contentType: string | null,
  backendBase: string,
  frontendOrigin: string,
): string {
  if (!contentType?.toLowerCase().includes("application/json")) return bodyText;
  if (!bodyText.includes(backendBase)) return bodyText;

  try {
    const parsed = JSON.parse(bodyText) as unknown;
    if (!parsed || typeof parsed !== "object") return bodyText;

    let changed = false;
    const record = parsed as Record<string, unknown>;

    // BetterAuth social sign-in may return { url, redirect } where url contains
    // a redirect_uri query param pointing to the backend baseURL.
    if (typeof record.url === "string" && record.url.includes(backendBase)) {
      try {
        const oauthUrl = new URL(record.url);
        const redirectUri = oauthUrl.searchParams.get("redirect_uri");
        if (redirectUri && redirectUri.startsWith(backendBase)) {
          oauthUrl.searchParams.set(
            "redirect_uri",
            redirectUri.replace(backendBase, frontendOrigin),
          );
          record.url = oauthUrl.toString();
          changed = true;
        } else if (record.url.startsWith(backendBase)) {
          record.url = record.url.replace(backendBase, frontendOrigin);
          changed = true;
        }
      } catch {
        // Not a parseable URL; leave unchanged.
      }
    }

    // Some flows may return callbackURL/redirectTo fields.
    for (const key of ["callbackURL", "redirectTo", "callbackUrl"] as const) {
      const value = record[key];
      if (typeof value === "string" && value.startsWith(backendBase)) {
        record[key] = value.replace(backendBase, frontendOrigin);
        changed = true;
      }
    }

    return changed ? JSON.stringify(record) : bodyText;
  } catch {
    return bodyText;
  }
}

async function proxyAuthRequest(
  request: NextRequest,
  context: { params: Promise<{ all?: string[] }> | { all?: string[] } },
): Promise<Response> {
  const backendBase = getBackendBaseUrl();
  const frontendOrigin = getFrontendOrigin(request);

  const resolvedParams = await Promise.resolve(context.params);
  const segments = Array.isArray(resolvedParams?.all) ? resolvedParams.all : [];
  const backendUrl = buildBackendUrl(request, segments);

  // Avoid accidental self-proxy loops.
  if (backendUrl.origin === frontendOrigin) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Auth proxy misconfiguration: backend target points to the frontend origin.",
      },
      { status: 500 },
    );
  }

  const method = request.method.toUpperCase();
  const headers = filterRequestHeaders(request, backendUrl);

  const init: RequestInit = {
    method,
    headers,
    redirect: "manual",
  };

  if (method !== "GET" && method !== "HEAD") {
    // Read raw body to preserve exact payload (JSON, form-encoded, etc.).
    const body = await request.arrayBuffer();
    if (body.byteLength > 0) {
      init.body = body;
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(backendUrl.toString(), init);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to reach auth backend.";
    return NextResponse.json(
      {
        success: false,
        message: "Auth proxy request failed.",
        error: { message },
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(lower)) return;
    // fetch already decodes content; forwarding these can corrupt the response.
    if (lower === "content-encoding" || lower === "content-length") return;
    // Set-Cookie is handled separately to preserve multiple values.
    if (lower === "set-cookie") return;
    if (lower === "location") {
      responseHeaders.set(
        "location",
        rewriteLocationHeader(value, backendBase, frontendOrigin),
      );
      return;
    }
    responseHeaders.set(key, value);
  });

  // Preserve all Set-Cookie headers.
  const getSetCookie = (upstream.headers as Headers & {
    getSetCookie?: () => string[];
  }).getSetCookie;
  const setCookies =
    typeof getSetCookie === "function"
      ? getSetCookie.call(upstream.headers)
      : [];

  if (setCookies.length > 0) {
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", sanitizeSetCookie(cookie));
    }
  } else {
    // Fallback: some runtimes expose a single combined value.
    const single = upstream.headers.get("set-cookie");
    if (single) {
      responseHeaders.append("set-cookie", sanitizeSetCookie(single));
    }
  }

  const contentType = upstream.headers.get("content-type");
  const rawBody = await upstream.text();
  const body = rewriteJsonRedirectUrls(
    rawBody,
    contentType,
    backendBase,
    frontendOrigin,
  );

  return new Response(body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

type RouteContext = { params: Promise<{ all?: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function OPTIONS(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}

export async function HEAD(request: NextRequest, context: RouteContext) {
  return proxyAuthRequest(request, context);
}
