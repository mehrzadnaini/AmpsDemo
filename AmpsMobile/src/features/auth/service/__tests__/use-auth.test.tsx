import { act, renderHook, waitFor } from "@testing-library/react-native";

import { configureAuth } from "../configure-auth";
import { useAuth } from "../use-auth";
import { createFakeApi, createMemoryStorage, makeSession, NOW } from "./test-helpers";

describe("useAuth", () => {
  it("follows the configured store from loading through sign-in and sign-out", async () => {
    configureAuth({ api: createFakeApi(), storage: createMemoryStorage(), now: () => NOW });
    const { result } = await renderHook(() => useAuth());

    await waitFor(() => expect(result.current.status).toBe("signedOut"));

    await act(() => result.current.signIn({ email: "sam@example.com", password: "secret" }));
    expect(result.current.status).toBe("signedIn");
    expect(result.current.user).toEqual(makeSession().user);

    await act(() => result.current.signOut());
    expect(result.current).toMatchObject({ status: "signedOut", user: null });
  });
});
