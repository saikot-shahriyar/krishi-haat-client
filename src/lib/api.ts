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
      availableOnly: query.availableOnly === undefined ? undefined : String(query.availableOnly),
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

/* eslint-disable @typescript-eslint/no-explicit-any */
function authHeaders(token: string, json = false): HeadersInit {
  const t = token.trim();
  if (!t) throw new ApiError("You must be signed in.", 401);
  return {
    Authorization: `Bearer ${t}`,
    ...(json ? { "Content-Type": "application/json" } : {}),
  };
}

export async function getMyOverview(token: string) {
  const res = await apiFetch<import("@/types/api").UserOverviewResponse>("/api/users/me/overview", { headers: authHeaders(token) });
  if (!res?.success || !res.data?.overview) throw new ApiError("Invalid overview response.", 500);
  return res.data.overview;
}

export async function getMyOrdersFiltered(token: string, status?: string) {
  const res = await apiFetch<import("@/types/api").MyOrdersResponse>("/api/orders/my", { headers: authHeaders(token), query: { status: status || undefined } });
  if (!res?.success || !Array.isArray(res.data?.orders)) throw new ApiError("Invalid orders response.", 500);
  return res.data.orders;
}

export async function getOperatorStats(token: string) {
  const res = await apiFetch<import("@/types/api").OperatorStatsResponse>("/api/operator/stats", { headers: authHeaders(token) });
  if (!res?.success || !res.data?.stats) throw new ApiError("Invalid operator stats response.", 500);
  return res.data.stats;
}

export async function getMyBatches(token: string, query: { status?: string; page?: number; limit?: number } = {}) {
  const res = await apiFetch<any>("/api/operator/batches", {
    headers: authHeaders(token),
    query: { status: query.status || undefined, page: query.page, limit: query.limit ?? 9 },
  });
  if (!res?.success || !Array.isArray(res.data?.batches)) throw new ApiError("Invalid batches response.", 500);
  return res as import("@/types/api").PagedResponse<{ batches: import("@/types/api").Batch[] }>;
}

export async function createBatch(token: string, payload: Record<string, unknown>) {
  const res = await apiFetch<any>("/api/batches", { method: "POST", headers: authHeaders(token, true), body: JSON.stringify(payload) });
  if (!res?.success || !res.data?.batch) throw new ApiError(getErrorMessage(res, "Failed to create batch."), 500);
  return res.data.batch as import("@/types/api").Batch;
}

export async function updateBatch(token: string, id: string, payload: Record<string, unknown>) {
  const res = await apiFetch<any>(`/api/batches/${encodeURIComponent(id)}`, { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify(payload) });
  if (!res?.success || !res.data?.batch) throw new ApiError(getErrorMessage(res, "Failed to update batch."), 500);
  return res.data.batch as import("@/types/api").Batch;
}

export async function deleteBatch(token: string, id: string) {
  const res = await apiFetch<any>(`/api/batches/${encodeURIComponent(id)}`, { method: "DELETE", headers: authHeaders(token) });
  if (!res?.success) throw new ApiError("Failed to delete batch.", 500);
  return res;
}

export async function updateBatchStatus(token: string, id: string, status: string) {
  const res = await apiFetch<any>(`/api/batches/${encodeURIComponent(id)}/status`, { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify({ status }) });
  if (!res?.success || !res.data?.batch) throw new ApiError("Failed to update batch status.", 500);
  return res.data.batch as import("@/types/api").Batch;
}

export async function getBatchOrders(token: string, id: string, status?: string) {
  const res = await apiFetch<import("@/types/api").BatchOrdersResponse>(`/api/batches/${encodeURIComponent(id)}/orders`, { headers: authHeaders(token), query: { status: status || undefined } });
  if (!res?.success || !Array.isArray(res.data?.orders) || !res.data?.summary) throw new ApiError("Invalid batch orders response.", 500);
  return res.data;
}

export async function getAdminStats(token: string) {
  const res = await apiFetch<import("@/types/api").AdminStatsResponse>("/api/admin/stats", { headers: authHeaders(token) });
  if (!res?.success || !res.data?.stats) throw new ApiError("Invalid admin stats response.", 500);
  return res.data.stats;
}

export async function getAdminAnalytics(token: string) {
  const res = await apiFetch<import("@/types/api").AdminAnalyticsResponse>("/api/admin/analytics", { headers: authHeaders(token) });
  if (!res?.success || !res.data?.analytics) throw new ApiError("Invalid admin analytics response.", 500);
  return res.data.analytics;
}

export async function getAdminUsers(token: string, query: { role?: string; page?: number; limit?: number } = {}) {
  const res = await apiFetch<any>("/api/admin/users", {
    headers: authHeaders(token),
    query: { role: query.role || undefined, page: query.page, limit: query.limit ?? 9 },
  });
  if (!res?.success || !Array.isArray(res.data?.users)) throw new ApiError("Invalid users response.", 500);
  return res as import("@/types/api").PagedResponse<{ users: import("@/types/api").AdminUser[] }>;
}

export async function verifyOperatorUser(token: string, id: string, isVerified: boolean) {
  const res = await apiFetch<any>(`/api/admin/users/${encodeURIComponent(id)}/verify`, { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify({ isVerified }) });
  if (!res?.success) throw new ApiError("Failed to update operator verification.", 500);
  return res.data?.user;
}

export async function getAdminBatches(token: string, query: { status?: string; page?: number; limit?: number } = {}) {
  const res = await apiFetch<any>("/api/admin/batches", {
    headers: authHeaders(token),
    query: { status: query.status || undefined, page: query.page, limit: query.limit ?? 9 },
  });
  if (!res?.success || !Array.isArray(res.data?.batches)) throw new ApiError("Invalid batches response.", 500);
  return res as import("@/types/api").PagedResponse<{ batches: import("@/types/api").Batch[] }>;
}

export async function getAdminPayments(token: string, query: { status?: string; page?: number; limit?: number } = {}) {
  const res = await apiFetch<any>("/api/admin/payments", {
    headers: authHeaders(token),
    query: { status: query.status || undefined, page: query.page, limit: query.limit ?? 9 },
  });
  if (!res?.success || !Array.isArray(res.data?.payments)) throw new ApiError("Invalid payments response.", 500);
  return res as import("@/types/api").PagedResponse<{ payments: import("@/types/api").PaymentRecord[]; totalValidRevenue?: number }>;
}

export async function getAdminCrops(token: string) {
  const res = await apiFetch<import("@/types/api").CropListResponse>("/api/crops?all=true", { headers: authHeaders(token) });
  if (!res?.success || !Array.isArray(res.data?.crops)) throw new ApiError("Invalid crops response.", 500);
  return res.data.crops;
}

export async function createCropAdmin(token: string, payload: Record<string, unknown>) {
  const res = await apiFetch<any>("/api/crops", { method: "POST", headers: authHeaders(token, true), body: JSON.stringify(payload) });
  if (!res?.success || !res.data?.crop) throw new ApiError(getErrorMessage(res, "Failed to create crop."), 500);
  return res.data.crop as import("@/types/api").Crop;
}

export async function updateCropAdmin(token: string, id: string, payload: Record<string, unknown>) {
  const res = await apiFetch<any>(`/api/crops/${encodeURIComponent(id)}`, { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify(payload) });
  if (!res?.success || !res.data?.crop) throw new ApiError(getErrorMessage(res, "Failed to update crop."), 500);
  return res.data.crop as import("@/types/api").Crop;
}

export async function deleteCropAdmin(token: string, id: string) {
  const res = await apiFetch<any>(`/api/crops/${encodeURIComponent(id)}`, { method: "DELETE", headers: authHeaders(token) });
  if (!res?.success) throw new ApiError("Failed to delete crop.", 500);
  return res;
}

export async function getMyProfile(token: string) {
  const res = await apiFetch<import("@/types/api").ProfileResponse>("/api/users/me", { headers: authHeaders(token) });
  if (!res?.success || !res.data?.user) throw new ApiError("Invalid profile response.", 500);
  return res.data.user;
}

export async function updateMyProfile(token: string, payload: Record<string, unknown>) {
  const res = await apiFetch<import("@/types/api").ProfileResponse>("/api/users/me", { method: "PATCH", headers: authHeaders(token, true), body: JSON.stringify(payload) });
  if (!res?.success || !res.data?.user) throw new ApiError(getErrorMessage(res, "Failed to update profile."), 500);
  return res.data.user;
}

export async function getAuthToken(): Promise<string> {
  const tokenResult = await (await import("@/lib/auth-client")).authClient.$fetch<{ token?: string }>("/token");
  const token = tokenResult.data?.token;
  if (tokenResult.error || typeof token !== "string" || !token.trim()) {
    throw new ApiError("Your session could not be verified. Please sign in again.", 401);
  }
  return token;
}
