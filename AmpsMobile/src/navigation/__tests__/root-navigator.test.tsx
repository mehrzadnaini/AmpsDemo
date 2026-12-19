import { render, screen } from "@testing-library/react-native";
import * as SplashScreen from "expo-splash-screen";
import type { ReactNode } from "react";

import { configureAuth, type AuthSession, type SessionStorage } from "@features";

import { RootNavigator } from "../root-navigator";

jest.mock("expo-splash-screen", () => ({ hide: jest.fn() }));

jest.mock("expo-router", () => {
  const { Text } = jest.requireActual("react-native");
  function Stack({ children }: { children: ReactNode }) {
    return children;
  }
  function Protected({ guard, children }: { guard: boolean; children: ReactNode }) {
    return guard ? children : null;
  }
  function Screen({ name }: { name: string }) {
    return <Text>{`route: ${name}`}</Text>;
  }
  return { Stack: Object.assign(Stack, { Protected, Screen }) };
});

const SESSION: AuthSession = {
  accessToken: "token-123",
  expiresAt: "2099-01-01T00:00:00Z",
  user: { id: 1, name: "Sam Technician", email: "sam@example.com", role: "Technician" },
};

function createStorage(initial: AuthSession | null): SessionStorage {
  let current = initial;
  return {
    load: async () => current,
    save: async (session) => {
      current = session;
    },
    clear: async () => {
      current = null;
    },
  };
}

async function renderNavigator(session: AuthSession | null) {
  configureAuth({ api: { signIn: async () => SESSION }, storage: createStorage(session) });
  await render(<RootNavigator />);
}

describe("RootNavigator", () => {
  it("allows only the sign-in route when signed out", async () => {
    await renderNavigator(null);

    expect(await screen.findByText("route: sign-in")).toBeOnTheScreen();
    expect(screen.queryByText("route: (app)")).not.toBeOnTheScreen();
  });

  it("allows only the signed-in routes when a saved session is restored", async () => {
    await renderNavigator(SESSION);

    expect(await screen.findByText("route: (app)")).toBeOnTheScreen();
    expect(screen.queryByText("route: sign-in")).not.toBeOnTheScreen();
  });

  it("hides the splash screen once the session check has finished", async () => {
    await renderNavigator(null);
    await screen.findByText("route: sign-in");

    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
  });
});
