import { ErrorEnvelopeSchema } from '@/integrations/backend/schemas/errors/envelope.schema';

/** Codes the transport assigns from an HTTP status, plus the ones for a missing or unreadable response. */
export type ApiErrorCode =
  | 'VALIDATION'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNPROCESSABLE'
  | 'RATE_LIMITED'
  | 'UNAVAILABLE'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'REQUEST_TIMEOUT'
  | 'REQUEST_CANCELED'
  | 'INVALID_RESPONSE'
  | 'UNKNOWN_ERROR';

const CODE_BY_STATUS: Readonly<Record<number, ApiErrorCode>> = {
  400: 'VALIDATION',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'UNPROCESSABLE',
  429: 'RATE_LIMITED',
  503: 'UNAVAILABLE',
};

/** The code for an HTTP status: a known status, else `SERVER_ERROR` for 5xx, else `UNKNOWN_ERROR`. */
export function codeForStatus(status: number): ApiErrorCode {
  return CODE_BY_STATUS[status] ?? (status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN_ERROR');
}

interface BackendErrorBody {
  readonly statusCode: number;
  readonly message: string | string[];
  readonly requestId?: string;
}

/** The Backend's `ErrorResponseDto`: `{ statusCode, message: string | string[], requestId }`. */
function isBackendErrorBody(body: unknown): body is BackendErrorBody {
  if (typeof body !== 'object' || body === null) return false;
  const { statusCode, message, requestId } = body as Record<string, unknown>;
  const isMessage = typeof message === 'string' || (Array.isArray(message) && message.every((m) => typeof m === 'string'));
  return typeof statusCode === 'number' && isMessage && (requestId === undefined || typeof requestId === 'string');
}

interface ApiErrorExtras {
  readonly requestId?: string;
  readonly messages?: readonly string[];
}

/** Lỗi chuẩn của tầng API, giúp UI không phụ thuộc trực tiếp vào cấu trúc lỗi của transport. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  /** Backend request id, for support and logs. */
  readonly requestId?: string;
  /** Every message the Backend returned (validation can return several); `message` is the first. */
  readonly messages: readonly string[];

  constructor(status: number, code: string, message: string, details?: unknown, extras: ApiErrorExtras = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = extras.requestId;
    this.messages = extras.messages ?? [message];
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
  get isForbidden(): boolean {
    return this.status === 403;
  }
  get isNotFound(): boolean {
    return this.status === 404;
  }
  get isValidation(): boolean {
    return this.status === 400 || this.status === 422;
  }
  get isServerError(): boolean {
    return this.status >= 500;
  }

  static fromPayload(status: number, body: unknown): ApiError {
    if (isBackendErrorBody(body)) {
      const messages = Array.isArray(body.message) ? body.message : [body.message];
      return new ApiError(status, codeForStatus(status), messages[0] ?? `Request failed: ${String(status)}`, undefined, {
        messages,
        requestId: body.requestId,
      });
    }

    // Envelope of the MSW handlers that remain until tasks 50–53 remove them.
    const parsed = ErrorEnvelopeSchema.safeParse(body);
    if (parsed.success) {
      return new ApiError(status, parsed.data.error.code, parsed.data.error.message, parsed.data.error.details);
    }

    return new ApiError(status, 'UNKNOWN_ERROR', `Request failed: ${String(status)}`);
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null);
    return ApiError.fromPayload(response.status, body);
  }
}
