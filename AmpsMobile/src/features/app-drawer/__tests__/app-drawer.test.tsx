import { fireEvent, render, screen } from "@testing-library/react-native";

import { configureAppearance } from "@features/appearance";
import { configureAuth, type AuthSession, type SessionStorage } from "@features/auth";

import { AppDrawerFooter } from "../app-drawer-footer";
import { AppDrawerHeader } from "../app-drawer-header";

jest.mock("expo-constants", () => ({ expoConfig: { version: "2.3.4" } }));

const SESSION: AuthSession = {
  accessToken: "token-123",
  expiresAt: "2099-01-01T00:00:00Z",
  user: { id: 1, name: "Sam Technician", email: "sam@example.com", role: "Technician" },
};

function createSignedInStorage(): SessionStorage {
  let current: AuthSession | null = SESSION;
  return {
    load: async () => current,
    save: async (session) => {
      current = session;
    },
    clear: jest.fn(async () => {
      current = null;
    }),
  };
}

async function renderDrawer(storage = createSignedInStorage()) {
  configureAuth({ api: { signIn: async () => SESSION }, storage });
  configureAppearance({ storage: { load: async () => null, save: async () => {} }, applyColorScheme: jest.fn() });
  await render(
    <>
      <AppDrawerHeader />
      <AppDrawerFooter />
    </>,
  );
  await screen.findByText("Sam Technician");
  return storage;
}

describe("AppDrawerHeader and AppDrawerFooter", () => {
  it("shows the signed-in user", async () => {
    await renderDrawer();

    expect(screen.getByText("sam@example.com")).toBeOnTheScreen();
  });

  it("shows the app version from the app config", async () => {
    await renderDrawer();

    expect(screen.getByText("Version 2.3.4")).toBeOnTheScreen();
  });

  it("signs out and clears the stored session", async () => {
    const storage = await renderDrawer();

    await fireEvent.press(screen.getByRole("button", { name: "Sign out" }));

    expect(storage.clear).toHaveBeenCalled();
  });
});
