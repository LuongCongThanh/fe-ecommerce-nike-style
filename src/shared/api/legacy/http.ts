import axios, { type AxiosResponse } from 'axios';

import { ApiError } from '@/shared/api/errors/api-error';

/**
 * The axios transport of the legacy mock API: base URL, query strings, the auth runtime seam and the
 * request functions' client. Tickets 50–53 move each flow to `src/shared/api/backend-client.ts` and
 * delete this file; ESLint lets only today's consumers import it.
 */

/**
 * Absolute Storefront origin for the legacy request functions: Node's `fetch`, unlike a browser, cannot
 * resolve a path-only URL. Next.js inlines `NEXT_PUBLIC_*` only where the code names the variable
 * literally, so it is read as `process.env.NEXT_PUBLIC_SITE_URL`, never through a dynamic key.
 */
export const API_BASE_URL = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_SITE_URL : undefined) ?? 'http://localhost:3000';

export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParamValue = string | number | boolean | null | undefined | readonly string[];

export interface ErrorEnvelope {
  message?: string;
  detail?: string;
  code?: string;
  details?: unknown;
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface ResponseSchema<TResponse> {
  parse(input: unknown): TResponse;
}

export interface RequestConfig<TResponse> {
  url: string;
  method: RequestMethod;
  params?: Record<string, QueryParamValue>;
  data?: unknown;
  schema?: ResponseSchema<TResponse>;
  skipRefresh?: boolean;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

/** How the transport reads the session: the `(auth)` runtime provider registers it on mount. */
export interface AuthRuntimeAdapter {
  getAccessToken(): string | null;
  refreshSession(): Promise<string>;
  onAuthFailure?(error: unknown): void;
}

let runtimeAdapter: AuthRuntimeAdapter | null = null;

/** Registers the session the transport uses; the returned function unregisters it if it is still the current one. */
export function registerAuthRuntimeAdapter(adapter: AuthRuntimeAdapter): () => void {
  runtimeAdapter = adapter;

  return () => {
    if (runtimeAdapter === adapter) {
      runtimeAdapter = null;
    }
  };
}

/**
 * Arrays repeat the key (`?size=M&size=L`), the form the API's list filters expect; `undefined`/`null`
 * are skipped.
 */
function withQueryString(url: string, params?: Record<string, QueryParamValue>): string {
  if (params === undefined) return url;

  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;

    if (Array.isArray(value)) {
      for (const item of value as readonly string[]) searchParams.append(key, item);
      continue;
    }
    searchParams.set(key, String(value));
  }

  const query = searchParams.toString();

  if (query === '') return url;

  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}

const axiosInstance = axios.create({
  withCredentials: true,
  // Tự xử lý status để mọi lỗi HTTP đều được chuẩn hóa thành ApiError.
  validateStatus: () => true,
});

// Nhiều request cùng nhận 401 chỉ được dùng chung một lần refresh token.
let inFlightRefresh: Promise<string> | null = null;

async function refreshSessionOnce(adapter: AuthRuntimeAdapter): Promise<string> {
  inFlightRefresh ??= adapter.refreshSession().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
  return Object.keys(headers).some((key) => key.toLowerCase() === name.toLowerCase());
}

async function executeRequest<TResponse>(
  config: RequestConfig<TResponse>,
  tokenOverride?: string,
  forceSkipRefresh = false,
): Promise<AxiosResponse<unknown>> {
  const adapter = runtimeAdapter;
  const token = tokenOverride ?? adapter?.getAccessToken() ?? null;
  const headers = { ...config.headers };

  if (config.data !== undefined && !hasHeader(headers, 'Content-Type')) {
    headers['Content-Type'] = 'application/json';
  }

  if (token !== null && !hasHeader(headers, 'Authorization')) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await axiosInstance.request<unknown>({
    url: withQueryString(config.url, config.params),
    method: config.method,
    headers,
    data: config.data,
    signal: config.signal,
  });

  if (response.status !== 401 || config.skipRefresh === true || forceSkipRefresh) {
    return response;
  }

  if (adapter === null) {
    return response;
  }

  try {
    const refreshedToken = await refreshSessionOnce(adapter);

    return await executeRequest(config, refreshedToken, true);
  } catch (error) {
    adapter.onAuthFailure?.(error);
    throw error;
  }
}

export async function request<TResponse>(config: RequestConfig<TResponse>): Promise<TResponse> {
  let response: AxiosResponse<unknown>;

  try {
    response = await executeRequest(config);
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;

    if (error.response !== undefined) {
      throw ApiError.fromPayload(error.response.status, error.response.data);
    }

    const isCanceled = error.code === 'ERR_CANCELED';
    throw new ApiError(0, isCanceled ? 'REQUEST_CANCELED' : 'NETWORK_ERROR', isCanceled ? 'Request canceled' : 'Network request failed');
  }

  if (response.status < 200 || response.status >= 300) {
    throw ApiError.fromPayload(response.status, response.data);
  }

  const body = response.status === 204 ? undefined : response.data;

  if (config.schema !== undefined) {
    return config.schema.parse(body);
  }

  return body as TResponse;
}

export const apiClient = {
  get: async <TResponse>(
    url: string,
    params?: Record<string, QueryParamValue>,
    options?: Omit<RequestConfig<TResponse>, 'url' | 'method' | 'params'>,
  ): Promise<TResponse> =>
    request<TResponse>({
      ...options,
      url,
      method: 'GET',
      params,
    }),

  post: async <TResponse>(url: string, data?: unknown, options?: Omit<RequestConfig<TResponse>, 'url' | 'method' | 'data'>): Promise<TResponse> =>
    request<TResponse>({
      ...options,
      url,
      method: 'POST',
      data,
    }),

  put: async <TResponse>(url: string, data?: unknown, options?: Omit<RequestConfig<TResponse>, 'url' | 'method' | 'data'>): Promise<TResponse> =>
    request<TResponse>({
      ...options,
      url,
      method: 'PUT',
      data,
    }),

  patch: async <TResponse>(url: string, data?: unknown, options?: Omit<RequestConfig<TResponse>, 'url' | 'method' | 'data'>): Promise<TResponse> =>
    request<TResponse>({
      ...options,
      url,
      method: 'PATCH',
      data,
    }),

  delete: async <TResponse>(url: string, options?: Omit<RequestConfig<TResponse>, 'url' | 'method'>): Promise<TResponse> =>
    request<TResponse>({
      ...options,
      url,
      method: 'DELETE',
    }),
};

/** Chỉ dùng trong test để tránh trạng thái refresh/auth rò rỉ giữa các test case. */
export function resetAuthRuntime(): void {
  inFlightRefresh = null;
  runtimeAdapter = null;
}
