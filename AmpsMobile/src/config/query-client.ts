import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@utils";

const MAX_RETRIES = 2;
const STALE_TIME_MS = 30_000;

/** Retries network failures and 5xx errors; a 4xx (bad input, no access, not found) fails at once. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && !error.isRetryable) return false;
  return failureCount < MAX_RETRIES;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, retry: shouldRetry },
      // A retried create or update could apply twice; the user retries it explicitly instead.
      mutations: { retry: false },
    },
  });
}

export const queryClient = createQueryClient();
