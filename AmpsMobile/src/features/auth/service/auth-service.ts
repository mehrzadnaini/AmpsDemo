import type { AuthApi, AuthSession, SessionStorage, SignInCredentials } from "./types";

export type AuthService = {
  restoreSession(): Promise<AuthSession | null>;
  signIn(credentials: SignInCredentials): Promise<AuthSession>;
  signOut(session: AuthSession | null): Promise<void>;
};

export type AuthServiceDeps = {
  api: AuthApi;
  storage: SessionStorage;
  now?: () => Date;
};

export function isSessionExpired(session: AuthSession, now: Date): boolean {
  const expiresAt = Date.parse(session.expiresAt);
  return Number.isNaN(expiresAt) || expiresAt <= now.getTime();
}

export function createAuthService({ api, storage, now = () => new Date() }: AuthServiceDeps): AuthService {
  return {
    async restoreSession() {
      const session = await storage.load();
      if (session === null) return null;

      if (isSessionExpired(session, now())) {
        await storage.clear();
        return null;
      }
      return session;
    },

    async signIn(credentials) {
      const session = await api.signIn(credentials);
      await storage.save(session);
      return session;
    },

    async signOut(session) {
      if (session !== null) {
        try {
          await api.signOut?.(session);
        } catch {
          // Best effort: the user can't act on a failed server-side logout.
        }
      }
      await storage.clear();
    },
  };
}
