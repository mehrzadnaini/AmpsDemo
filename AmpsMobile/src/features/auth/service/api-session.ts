import type { Client } from "@api/client";
// The generated barrel doesn't export the client instance, so this is the one deep import of @api.
import { client } from "@api/client.gen";

import type { AuthStore } from "./auth-store";

type SessionSource = Pick<AuthStore, "getState" | "signOut">;

/** Adds the session's token to every request and signs out when the API rejects it. Returns a function that detaches both. */
export function attachSessionToApiClient(store: SessionSource, apiClient: Client = client): () => void {
  const addToken = (request: Request) => {
    const token = store.getState().session?.accessToken;
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }
    return request;
  };

  const signOutOnRejectedToken = (response: Response, request: Request) => {
    // Only for requests that carried a token: a failed sign-in is also a 401 and must not sign anyone out.
    if (response.status === 401 && request.headers.has("Authorization")) {
      void store.signOut();
    }
    return response;
  };

  apiClient.interceptors.request.use(addToken);
  apiClient.interceptors.response.use(signOutOnRejectedToken);

  return () => {
    apiClient.interceptors.request.eject(addToken);
    apiClient.interceptors.response.eject(signOutOnRejectedToken);
  };
}
