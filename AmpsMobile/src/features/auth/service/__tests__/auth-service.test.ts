import { createAuthService, isSessionExpired } from "../auth-service";
import { createFakeApi, createMemoryStorage, makeSession, NOW } from "./test-helpers";

const credentials = { email: "sam@example.com", password: "secret" };

describe("createAuthService", () => {
  describe("restoreSession", () => {
    it("returns null when nothing is stored", async () => {
      const service = createAuthService({ api: createFakeApi(), storage: createMemoryStorage(), now: () => NOW });

      await expect(service.restoreSession()).resolves.toBeNull();
    });

    it("returns a stored session that hasn't expired", async () => {
      const session = makeSession();
      const service = createAuthService({ api: createFakeApi(), storage: createMemoryStorage(session), now: () => NOW });

      await expect(service.restoreSession()).resolves.toEqual(session);
    });

    it("clears and ignores an expired session", async () => {
      const storage = createMemoryStorage(makeSession({ expiresAt: "2026-12-19T11:59:59Z" }));
      const service = createAuthService({ api: createFakeApi(), storage, now: () => NOW });

      await expect(service.restoreSession()).resolves.toBeNull();
      expect(storage.current).toBeNull();
    });
  });

  describe("signIn", () => {
    it("signs in through the API and persists the session", async () => {
      const api = createFakeApi();
      const storage = createMemoryStorage();
      const service = createAuthService({ api, storage, now: () => NOW });

      const session = await service.signIn(credentials);

      expect(api.signIn).toHaveBeenCalledWith(credentials);
      expect(storage.current).toEqual(session);
    });

    it("rejects with the API error and stores nothing when sign-in fails", async () => {
      const api = createFakeApi({ signIn: jest.fn().mockRejectedValue(new Error("Invalid credentials")) });
      const storage = createMemoryStorage();
      const service = createAuthService({ api, storage, now: () => NOW });

      await expect(service.signIn(credentials)).rejects.toThrow("Invalid credentials");
      expect(storage.current).toBeNull();
    });
  });

  describe("signOut", () => {
    it("calls the server-side logout and clears the stored session", async () => {
      const session = makeSession();
      const api = createFakeApi();
      const storage = createMemoryStorage(session);
      const service = createAuthService({ api, storage, now: () => NOW });

      await service.signOut(session);

      expect(api.signOut).toHaveBeenCalledWith(session);
      expect(storage.current).toBeNull();
    });

    it("still clears the local session when the server-side logout fails", async () => {
      const api = createFakeApi({ signOut: jest.fn().mockRejectedValue(new Error("Network error")) });
      const storage = createMemoryStorage(makeSession());
      const service = createAuthService({ api, storage, now: () => NOW });

      await expect(service.signOut(makeSession())).resolves.toBeUndefined();
      expect(storage.current).toBeNull();
    });

    it("works when the API has no server-side logout", async () => {
      const storage = createMemoryStorage(makeSession());
      const service = createAuthService({ api: { signIn: jest.fn() }, storage, now: () => NOW });

      await service.signOut(makeSession());

      expect(storage.current).toBeNull();
    });
  });
});

describe("isSessionExpired", () => {
  it.each([
    ["one second before expiry", "2026-12-19T12:00:01Z", false],
    ["exactly at expiry", "2026-12-19T12:00:00Z", true],
    ["after expiry", "2026-12-19T11:00:00Z", true],
    ["an unparseable date", "not-a-date", true],
  ])("treats %s correctly", (_label, expiresAt, expected) => {
    expect(isSessionExpired(makeSession({ expiresAt }), NOW)).toBe(expected);
  });
});
