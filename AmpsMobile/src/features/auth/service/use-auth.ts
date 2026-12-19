import { useSyncExternalStore } from "react";

import { getAuthStore } from "./configure-auth";
import type { AuthStatus, AuthUser, SignInCredentials } from "./types";

export type UseAuthResult = {
  status: AuthStatus;
  user: AuthUser | null;
  signIn(credentials: SignInCredentials): Promise<void>;
  signOut(): Promise<void>;
};

export function useAuth(): UseAuthResult {
  const store = getAuthStore();
  const { status, session } = useSyncExternalStore(store.subscribe, store.getState);

  return {
    status,
    user: session?.user ?? null,
    signIn: store.signIn,
    signOut: store.signOut,
  };
}
