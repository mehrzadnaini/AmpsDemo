import { createHttpAuthApi, type LoginResult } from "../http-auth-api";

const CREDENTIALS = { email: "sam@example.com", password: "secret" };

function loginReturning(result: Partial<LoginResult>) {
  return jest.fn(async () => result as LoginResult);
}

describe("createHttpAuthApi", () => {
  it("sends the credentials and maps the response to a session", async () => {
    const login = loginReturning({
      data: {
        access_token: "jwt",
        expires_at: "2026-12-20T05:00:00Z",
        user: { id: 1, name: "Sam", email: "sam@example.com", role: "Technician" },
      },
      error: undefined,
    });

    const session = await createHttpAuthApi({ login }).signIn(CREDENTIALS);

    expect(login).toHaveBeenCalledWith({ body: CREDENTIALS });
    expect(session).toEqual({
      accessToken: "jwt",
      expiresAt: "2026-12-20T05:00:00Z",
      user: { id: 1, name: "Sam", email: "sam@example.com", role: "Technician" },
    });
  });

  it.each([
    ["a 401", { status: 401 } as Response, "Invalid email or password."],
    ["a server error", { status: 500 } as Response, "Something went wrong on the server. Try again."],
    ["no response (network error)", undefined, "Can't reach the server. Check your connection and try again."],
  ])("throws a readable message for %s", async (_case, response, message) => {
    const login = loginReturning({ data: undefined, error: {}, response });

    await expect(createHttpAuthApi({ login }).signIn(CREDENTIALS)).rejects.toThrow(message);
  });
});
