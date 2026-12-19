import type { AuthApi, AuthSession, SessionStorage } from "../types";

export const NOW = new Date("2026-12-19T12:00:00Z");

export function makeSession(overrides: Partial<AuthSession> = {}): AuthSession {
  return {
    accessToken: "token-123",
    expiresAt: "2026-12-19T13:00:00Z",
    user: { id: 1, name: "Sam Technician", email: "sam@example.com", role: "Technician" },
    ...overrides,
  };
}

export function createMemoryStorage(initial: AuthSession | null = null): SessionStorage & { current: AuthSession | null } {
  return {
    current: initial,
    async load() {
      return this.current;
    },
    async save(session) {
      this.current = session;
    },
    async clear() {
      this.current = null;
    },
  };
}

export function createFakeApi(overrides: Partial<AuthApi> = {}): jest.Mocked<Required<AuthApi>> {
  return {
    signIn: jest.fn(async () => makeSession()),
    signOut: jest.fn(async () => undefined),
    ...overrides,
  } as jest.Mocked<Required<AuthApi>>;
}
