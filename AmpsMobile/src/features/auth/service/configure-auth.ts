import { attachSessionToApiClient } from "./api-session";
import { createAuthService, type AuthServiceDeps } from "./auth-service";
import { createAuthStore, type AuthStore } from "./auth-store";

let activeStore: AuthStore | null = null;
let detachFromApiClient: (() => void) | null = null;

/** Replaces the app's auth store, connects it to the API client and starts restoring the saved session. Call once at startup; tests call it with fakes. */
export function configureAuth(deps: AuthServiceDeps): AuthStore {
  const store = createAuthStore(createAuthService(deps));
  activeStore = store;

  detachFromApiClient?.();
  detachFromApiClient = attachSessionToApiClient(store);

  void store.restore();
  return store;
}

export function getAuthStore(): AuthStore {
  if (activeStore === null) {
    throw new Error("Call configureAuth() at startup before using useAuth().");
  }
  return activeStore;
}
