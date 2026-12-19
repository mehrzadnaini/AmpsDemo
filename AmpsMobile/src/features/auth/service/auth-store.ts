import type { AuthService } from "./auth-service";
import type { AuthSession, AuthStatus, SignInCredentials } from "./types";

export type AuthState = {
  status: AuthStatus;
  session: AuthSession | null;
};

export type AuthStore = {
  getState(): AuthState;
  subscribe(listener: () => void): () => void;
  restore(): Promise<void>;
  signIn(credentials: SignInCredentials): Promise<void>;
  signOut(): Promise<void>;
};

const LOADING: AuthState = { status: "loading", session: null };
const SIGNED_OUT: AuthState = { status: "signedOut", session: null };

export function createAuthStore(service: AuthService): AuthStore {
  let state = LOADING;
  const listeners = new Set<() => void>();

  function setState(next: AuthState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    async restore() {
      const session = await service.restoreSession().catch(() => null);
      setState(session ? { status: "signedIn", session } : SIGNED_OUT);
    },

    async signIn(credentials) {
      const session = await service.signIn(credentials);
      setState({ status: "signedIn", session });
    },

    async signOut() {
      try {
        await service.signOut(state.session);
      } finally {
        setState(SIGNED_OUT);
      }
    },
  };
}
