export type ApiErrorKind =
  | "network"
  | "unauthorized"
  | "forbidden"
  | "notFound"
  | "conflict"
  | "validation"
  | "server";

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  network: "Can't reach the server. Check your connection and try again.",
  unauthorized: "Your session has expired. Sign in again.",
  forbidden: "You don't have permission to do that.",
  notFound: "This item no longer exists.",
  conflict: "Someone else changed this. Reload and try again.",
  validation: "Some fields are invalid.",
  server: "Something went wrong on the server. Try again.",
};

export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string = DEFAULT_MESSAGES[kind],
    readonly status?: number,
    readonly fieldErrors: FieldErrors = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Worth retrying automatically: the same request may succeed later. A 4xx won't. */
  get isRetryable(): boolean {
    return this.kind === "network" || this.kind === "server";
  }
}

function kindForStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "validation";
  return "server";
}

type ProblemDetailsLike = { title?: unknown; errors?: unknown };

function readProblemDetails(error: unknown): { title?: string; fieldErrors: FieldErrors } {
  if (typeof error !== "object" || error === null) return { fieldErrors: {} };
  const { title, errors } = error as ProblemDetailsLike;
  const fieldErrors: FieldErrors = {};
  if (typeof errors === "object" && errors !== null) {
    for (const [field, messages] of Object.entries(errors)) {
      if (Array.isArray(messages)) fieldErrors[field] = messages.filter((m): m is string => typeof m === "string");
    }
  }
  return { title: typeof title === "string" ? title : undefined, fieldErrors };
}

export type FailedApiResult = { error: unknown; response?: Response };

/** Turns a failed generated-SDK result into an ApiError. No response means the request never reached the API. */
export function toApiError({ error, response }: FailedApiResult): ApiError {
  if (response === undefined) {
    return new ApiError("network");
  }

  const kind = kindForStatus(response.status);
  const { title, fieldErrors } = readProblemDetails(error);
  // Only these titles are written for users; for other statuses ASP.NET's default titles are too technical.
  const message = (kind === "validation" || kind === "conflict") && title ? title : DEFAULT_MESSAGES[kind];
  return new ApiError(kind, message, response.status, fieldErrors);
}

export type ApiResult<T> = ({ data: T; error: undefined } | { data: undefined; error: unknown }) & { response?: Response };

/** Returns the data of a generated-SDK result, or throws it as an ApiError. Use it in TanStack Query query functions. */
export function unwrap<T>(result: ApiResult<T>): T {
  if (result.error === undefined) {
    return result.data as T;
  }
  throw toApiError(result);
}
