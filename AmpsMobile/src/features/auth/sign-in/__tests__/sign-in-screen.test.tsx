import { fireEvent, render, screen } from "@testing-library/react-native";

import {
  configureAuth,
  type AuthApi,
  type AuthSession,
  type SessionStorage,
} from "../../service";

import { SignInScreen } from "../sign-in-screen";

const SESSION: AuthSession = {
  accessToken: "token-123",
  expiresAt: "2099-01-01T00:00:00Z",
  user: { id: 1, name: "Sam Technician", email: "sam@example.com", role: "Technician" },
};

function createSignedOutStorage(): SessionStorage {
  let current: AuthSession | null = null;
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

async function renderSignIn(signIn: AuthApi["signIn"] = jest.fn(async () => SESSION)) {
  configureAuth({ api: { signIn }, storage: createSignedOutStorage() });
  await render(<SignInScreen />);
  return { signIn };
}

async function fillIn(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText("Email"), email);
  await fireEvent.changeText(screen.getByLabelText("Password"), password);
}

describe("SignInScreen", () => {
  it("asks for both fields and doesn't call the API when one is empty", async () => {
    const { signIn } = await renderSignIn();

    await fillIn("sam@example.com", "");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter your email and password.");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("treats a whitespace-only email as empty", async () => {
    const { signIn } = await renderSignIn();

    await fillIn("   ", "secret");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter your email and password.");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("signs in with the trimmed email", async () => {
    const { signIn } = await renderSignIn();

    await fillIn("  sam@example.com ", "secret");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    expect(signIn).toHaveBeenCalledWith({ email: "sam@example.com", password: "secret" });
    expect(screen.queryByRole("alert")).not.toBeOnTheScreen();
  });

  it("submits from the password field's Go key", async () => {
    const { signIn } = await renderSignIn();

    await fillIn("sam@example.com", "secret");
    await fireEvent(screen.getByLabelText("Password"), "submitEditing");

    expect(signIn).toHaveBeenCalledTimes(1);
  });

  it("shows the API's error and lets the user try again", async () => {
    const signIn = jest.fn(async () => {
      throw new Error("Wrong email or password.");
    });
    await renderSignIn(signIn);

    await fillIn("sam@example.com", "wrong");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(screen.getByLabelText("Email")).toBeEnabled();
  });

  it("shows the admin and technician demo accounts", async () => {
    await renderSignIn();

    expect(
      screen.getByText(
        "Demo accounts:\nAdmin: admin1@amps.dev / admin1\nTechnician: technician1@amps.dev / technician1",
      ),
    ).toBeOnTheScreen();
  });
});
