import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const configuredBaseURL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

const isLocalBackend =
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredBaseURL);

/**
 * In production we route auth through the Next.js same-origin proxy
 * (/api/auth/*) to avoid cross-site cookie issues between the frontend and the
 * backend. In local development we keep the direct backend URL to preserve the
 * existing local workflow.
 */
const authBaseURL = isLocalBackend
  ? configuredBaseURL
  : typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  // BetterAuth is mounted on the server at /api/auth/*.
  basePath: "/api/auth",
  plugins: [jwtClient()],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession["user"];
