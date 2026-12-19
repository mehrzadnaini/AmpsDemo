import { createAuthService, type AuthService } from "../auth-service";
import { createAuthStore } from "../auth-store";
import { createFakeApi, createMemoryStorage, makeSession, NOW } from "./test-helpers";

function createStore(overrides: Partial<Parameters<typeof createAuthService>[0]> = {}) {
  return createAuthStore(
    createAuthService({ api: createFakeApi(), storage: createMemoryStorage(), now: () => NOW, ...overrides }),
  );
}

const CREDENTIALS = { email: "sam@example.com", password: "secret" };

describe("createAuthStore", () => {
  it("starts loading", () => {
    expect(createStore().getState()).toEqual({ status: "loading", session: null });
  });

  it("becomes signed out when no session is stored", async () => {
    const store = createStore();

    await store.restore();

    expect(store.getState()).toEqual({ status: "signedOut", session: null });
  });

  it("restores a saved session", async () => {
    const session = makeSession();
    const store = createStore({ storage: createMemoryStorage(session) });

    await store.restore();

    expect(store.getState()).toEqual({ status: "signedIn", session });
  });

  it("is signed out when restoring the session fails", async () => {
    const service: AuthService = {
      restoreSession: jest.fn().mockRejectedValue(new Error("Keychain unavailable")),
      signIn: jest.fn(),
      signOut: jest.fn(),
    };
    const store = createAuthStore(service);

    await store.restore();

    expect(store.getState().status).toBe("signedOut");
  });

  it("signs in and stores the session", async () => {
    const storage = createMemoryStorage();
    const store = createStore({ storage });
    await store.restore();

    await store.signIn(CREDENTIALS);

    expect(store.getState()).toEqual({ status: "signedIn", session: makeSession() });
    expect(storage.current).not.toBeNull();
  });

  it("stays signed out and rethrows when sign-in is rejected", async () => {
    const api = createFakeApi({ signIn: jest.fn().mockRejectedValue(new Error("Invalid credentials")) });
    const store = createStore({ api });
    await store.restore();

    await expect(store.signIn(CREDENTIALS)).rejects.toThrow("Invalid credentials");

    expect(store.getState().status).toBe("signedOut");
  });

  it("signs out and clears the stored session", async () => {
    const storage = createMemoryStorage(makeSession());
    const store = createStore({ storage });
    await store.restore();

    await store.signOut();

    expect(store.getState()).toEqual({ status: "signedOut", session: null });
    expect(storage.current).toBeNull();
  });

  it("notifies subscribers on every change until they unsubscribe", async () => {
    const store = createStore();
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);

    await store.restore();
    await store.signIn(CREDENTIALS);
    unsubscribe();
    await store.signOut();

    expect(listener).toHaveBeenCalledTimes(2);
  });
});
