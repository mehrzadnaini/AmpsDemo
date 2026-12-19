import { createClient } from "@api/client";

import { attachSessionToApiClient } from "../api-session";
import type { AuthState } from "../auth-store";
import { makeSession } from "./test-helpers";

function setup({ state, status = 200 }: { state: AuthState; status?: number }) {
  const fetch = jest.fn(async (_input: RequestInfo | URL) => new Response("{}", { status, headers: { "Content-Type": "application/json" } }));
  const apiClient = createClient({ baseUrl: "http://api.test", fetch });
  const store = { getState: () => state, signOut: jest.fn(async () => undefined) };
  const detach = attachSessionToApiClient(store, apiClient);
  // The generated client always calls fetch with a Request object.
  const sentRequest = () => fetch.mock.calls[0][0] as Request;
  return { apiClient, store, detach, sentRequest };
}

const SIGNED_IN: AuthState = { status: "signedIn", session: makeSession({ accessToken: "jwt-1" }) };
const SIGNED_OUT: AuthState = { status: "signedOut", session: null };

describe("attachSessionToApiClient", () => {
  it("adds the bearer token when signed in", async () => {
    const { apiClient, sentRequest } = setup({ state: SIGNED_IN });

    await apiClient.get({ url: "/api/v1/issues" });

    expect(sentRequest().headers.get("Authorization")).toBe("Bearer jwt-1");
  });

  it("sends no Authorization header when signed out", async () => {
    const { apiClient, sentRequest } = setup({ state: SIGNED_OUT });

    await apiClient.get({ url: "/api/v1/issues" });

    expect(sentRequest().headers.has("Authorization")).toBe(false);
  });

  it("signs out when the API rejects the token", async () => {
    const { apiClient, store } = setup({ state: SIGNED_IN, status: 401 });

    await apiClient.get({ url: "/api/v1/issues" });

    expect(store.signOut).toHaveBeenCalledTimes(1);
  });

  it("doesn't sign out on a 401 to a request without a token, such as a failed sign-in", async () => {
    const { apiClient, store } = setup({ state: SIGNED_OUT, status: 401 });

    await apiClient.post({ url: "/api/v1/auth/login" });

    expect(store.signOut).not.toHaveBeenCalled();
  });

  it("stops adding the token once detached", async () => {
    const { apiClient, detach, sentRequest } = setup({ state: SIGNED_IN });

    detach();
    await apiClient.get({ url: "/api/v1/issues" });

    expect(sentRequest().headers.has("Authorization")).toBe(false);
  });
});
