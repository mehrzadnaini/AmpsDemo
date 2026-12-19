import * as SecureStore from "expo-secure-store";

import type { AuthSession, SessionStorage } from "./types";

// SecureStore keys allow only letters, digits, ".", "-" and "_".
const SESSION_KEY = "amps.auth.session";

const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  // Readable only while the device is unlocked, and never restored to another device from a backup.
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) return false;
  const session = value as Partial<AuthSession>;
  return (
    typeof session.accessToken === "string" &&
    typeof session.expiresAt === "string" &&
    typeof session.user === "object" &&
    session.user !== null &&
    typeof session.user.id === "number"
  );
}

// Never AsyncStorage: tokens must be stored encrypted. expo-secure-store isn't available on web.
export function createSecureSessionStorage(): SessionStorage {
  return {
    async load() {
      const raw = await SecureStore.getItemAsync(SESSION_KEY, STORE_OPTIONS);
      if (raw === null) return null;

      try {
        const parsed: unknown = JSON.parse(raw);
        if (isAuthSession(parsed)) return parsed;
      } catch {
        // Invalid JSON is handled below like any other unreadable value.
      }
      // Corrupted or outdated format: remove it so the user simply signs in again.
      await SecureStore.deleteItemAsync(SESSION_KEY, STORE_OPTIONS);
      return null;
    },

    async save(session) {
      await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), STORE_OPTIONS);
    },

    async clear() {
      await SecureStore.deleteItemAsync(SESSION_KEY, STORE_OPTIONS);
    },
  };
}
