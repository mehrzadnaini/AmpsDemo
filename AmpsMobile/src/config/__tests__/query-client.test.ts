import { ApiError } from "@utils";

import { shouldRetry } from "../query-client";

describe("shouldRetry", () => {
  it("retries network and server errors up to twice", () => {
    expect(shouldRetry(0, new ApiError("network"))).toBe(true);
    expect(shouldRetry(1, new ApiError("server"))).toBe(true);
    expect(shouldRetry(2, new ApiError("network"))).toBe(false);
  });

  it.each(["unauthorized", "forbidden", "notFound", "conflict", "validation"] as const)(
    "never retries a %s error",
    (kind) => {
      expect(shouldRetry(0, new ApiError(kind))).toBe(false);
    },
  );

  it("retries an unexpected error like a network error", () => {
    expect(shouldRetry(0, new Error("boom"))).toBe(true);
  });
});
