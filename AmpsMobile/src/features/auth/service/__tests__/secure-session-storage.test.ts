import * as SecureStore from "expo-secure-store";

import { createSecureSessionStorage } from "../secure-session-storage";
import { makeSession } from "./test-helpers";

jest.mock("expo-secure-store", () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 5,
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedStore = jest.mocked(SecureStore);
const KEY = "amps.auth.session";
const OPTIONS = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

describe("createSecureSessionStorage", () => {
  it("saves the session as JSON in secure storage, device-only", async () => {
    const session = makeSession();

    await createSecureSessionStorage().save(session);

    expect(mockedStore.setItemAsync).toHaveBeenCalledWith(KEY, JSON.stringify(session), OPTIONS);
  });

  it("loads a stored session", async () => {
    const session = makeSession();
    mockedStore.getItemAsync.mockResolvedValue(JSON.stringify(session));

    await expect(createSecureSessionStorage().load()).resolves.toEqual(session);
    expect(mockedStore.getItemAsync).toHaveBeenCalledWith(KEY, OPTIONS);
  });

  it("returns null when nothing is stored", async () => {
    mockedStore.getItemAsync.mockResolvedValue(null);

    await expect(createSecureSessionStorage().load()).resolves.toBeNull();
    expect(mockedStore.deleteItemAsync).not.toHaveBeenCalled();
  });

  it.each([
    ["invalid JSON", "{not json"],
    ["an unexpected shape", JSON.stringify({ token: "old-format" })],
  ])("deletes and ignores %s", async (_label, raw) => {
    mockedStore.getItemAsync.mockResolvedValue(raw);

    await expect(createSecureSessionStorage().load()).resolves.toBeNull();
    expect(mockedStore.deleteItemAsync).toHaveBeenCalledWith(KEY, OPTIONS);
  });

  it("clears the stored session", async () => {
    await createSecureSessionStorage().clear();

    expect(mockedStore.deleteItemAsync).toHaveBeenCalledWith(KEY, OPTIONS);
  });
});
