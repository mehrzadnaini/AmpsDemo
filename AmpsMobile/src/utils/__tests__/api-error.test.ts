import { ApiError, toApiError, unwrap } from "../api-error";

const response = (status: number) => ({ status }) as Response;

describe("toApiError", () => {
  it("treats a missing response as a network error", () => {
    const error = toApiError({ error: new TypeError("Network request failed") });

    expect(error.kind).toBe("network");
    expect(error.message).toBe("Can't reach the server. Check your connection and try again.");
    expect(error.status).toBeUndefined();
  });

  it.each([
    [401, "unauthorized"],
    [403, "forbidden"],
    [404, "notFound"],
    [409, "conflict"],
    [400, "validation"],
    [422, "validation"],
    [500, "server"],
    [503, "server"],
  ] as const)("maps status %i to %s", (status, kind) => {
    expect(toApiError({ error: {}, response: response(status) }).kind).toBe(kind);
  });

  it("keeps validation field errors and the problem title", () => {
    const error = toApiError({
      error: { title: "One or more validation errors occurred.", errors: { Email: ["The Email field is required."] } },
      response: response(400),
    });

    expect(error.message).toBe("One or more validation errors occurred.");
    expect(error.fieldErrors).toEqual({ Email: ["The Email field is required."] });
  });

  it("uses its own message instead of a technical server title", () => {
    const error = toApiError({ error: { title: "An error occurred while processing your request." }, response: response(500) });

    expect(error.message).toBe("Something went wrong on the server. Try again.");
  });
});

describe("ApiError.isRetryable", () => {
  it.each([
    ["network", true],
    ["server", true],
    ["unauthorized", false],
    ["validation", false],
    ["notFound", false],
  ] as const)("%s → %s", (kind, expected) => {
    expect(new ApiError(kind).isRetryable).toBe(expected);
  });
});

describe("unwrap", () => {
  it("returns the data of a successful result", () => {
    expect(unwrap({ data: { id: 1 }, error: undefined })).toEqual({ id: 1 });
  });

  it("throws an ApiError for a failed result", () => {
    expect(() => unwrap({ data: undefined, error: {}, response: response(404) })).toThrow(ApiError);
  });
});
