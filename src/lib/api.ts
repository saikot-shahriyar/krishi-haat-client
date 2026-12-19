import type {
  AiAssistantResponse,
  Batch,
  BatchDetailsResponse,
  BatchListQuery,
  BatchListResponse,
  CreateOrderPayload,
  CreateOrderResponse,
  Crop,
  CropListResponse,
  MyOrdersResponse,
  MyPaymentsResponse,
  Order,
  PaymentRecord,
} from "@/types/api";

const DEFAULT_API_BASE_URL = "http://localhost:5000";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = raw && raw.length > 0 ? raw : DEFAULT_API_BASE_URL;
  return base.replace(/\/$/, "");
}

function buildUrl(path: string, query?: Record<string, string | number | undefined | null>): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${getApiBaseUrl()}${normalizedPath}`);

  if (query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      params.set(key, String(value));
    }
    const queryString = params.toString();
    if (queryString) url.search = queryString;
  }

  return url.toString();
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiError(
      "The server returned an invalid response. Please try again.",
      response.status,
    );
  }
}

function getErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const record = payload as { message?: unknown; error?: { details?: unknown } };
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message;
    }
  }
  return fallback;
}

function getErrorDetails(payload: unknown): unknown {
  if (payload && typeof payload === "object") {
    const record = payload as { error?: { details?: unknown }; details?: unknown };
    return record.error?.details ?? record.details;
  }
  return undefined;
}

async function apiFetch<T>(path: string, options?: RequestInit & { query?: Record<string, string | number | undefined | null> }): Promise<T> {
  const { query, headers, ...init } = options ?? {};
  const url = buildUrl(path, query);

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(headers ?? {}),
      },
      cache: init.cache ?? "no-store",
    });
  } catch {
    throw new ApiError("Unable to connect to the server. Please check your connection and try again.", 0);
  }

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, `Request failed (${response.status}).`),
      response.status,
      getErrorDetails(payload),
    );
  }

  if (payload === null || typeof payload !== "object") {
    throw new ApiError("The server returned an empty response.", response.status);
  }

  return payload as T;
}

export async function getBatches(query: BatchListQuery = {}): Promise<BatchListResponse> {
  const response = await apiFetch<BatchListResponse>("/api/batches", {
    method: "GET",
    query: {
      search: query.search,
      category: query.category,
      district: query.district,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
  });

  if (!response?.success || !Array.isArray(response.data?.batches)) {
    throw new ApiError("The server returned an invalid batches response.", 500);
  }

  return response;
}

export async function getBatchById(id: string): Promise<Batch> {
  const normalizedId = id.trim();
  if (!normalizedId) {
    throw new ApiError("Batch ID is required.", 400);
  }

  const response = await apiFetch<BatchDetailsResponse>(`/api/batches/${encodeURIComponent(normalizedId)}`, {
    method: "GET",
  });

  if (!response?.success || !response.data?.batch || typeof response.data.batch !== "object") {
    throw new ApiError("The server returned an invalid batch response.", 500);
  }

  return response.data.batch;
}

export async function getCrops(): Promise<Crop[]> {
  const response = await apiFetch<CropListResponse>("/api/crops", {
    method: "GET",
  });

  if (!response?.success || !Array.isArray(response.data?.crops)) {
    throw new ApiError("The server returned an invalid crops response.", 500);
  }

  return response.data.crops;
}

export async function createOrderAndInitiatePayment(
  payload: CreateOrderPayload,
  accessToken: string,
): Promise<CreateOrderResponse> {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError("You must be signed in to place an order.", 401);
  }

  const response = await apiFetch<CreateOrderResponse>("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response?.success || !response.data?.order || typeof response.data.order !== "object") {
    throw new ApiError("The server returned an invalid order response.", 500);
  }

  const gatewayUrl = response.data.gatewayUrl || response.data.GatewayPageURL;
  if (typeof gatewayUrl !== "string" || !gatewayUrl.trim()) {
    throw new ApiError("Payment gateway URL was not returned. Please try again.", 502);
  }

  return response;
}

export async function getMyOrders(accessToken: string): Promise<Order[]> {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError("You must be signed in to view your orders.", 401);
  }

  const response = await apiFetch<MyOrdersResponse>("/api/orders/my", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response?.success || !Array.isArray(response.data?.orders)) {
    throw new ApiError("The server returned an invalid orders response.", 500);
  }

  return response.data.orders;
}

export async function getMyPayments(accessToken: string): Promise<PaymentRecord[]> {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError("You must be signed in to view your payment history.", 401);
  }

  const response = await apiFetch<MyPaymentsResponse>("/api/payments/my", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response?.success || !Array.isArray(response.data?.payments)) {
    throw new ApiError("The server returned an invalid payment history response.", 500);
  }

  return response.data.payments;
}

export async function askHarvestAssistant(message: string, accessToken: string): Promise<string> {
  const token = accessToken.trim();
  if (!token) {
    throw new ApiError("You must be signed in to use the Harvest Assistant.", 401);
  }

  const response = await apiFetch<AiAssistantResponse>("/api/ai/assistant", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message }),
  });

  const reply = response?.data?.reply;
  if (!response?.success || typeof reply !== "string" || !reply.trim()) {
    throw new ApiError("The assistant returned an invalid response. Please try again.", 500);
  }

  return reply;
}
