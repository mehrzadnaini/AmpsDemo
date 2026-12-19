import { renderHook } from "@testing-library/react-native";

import { useAuth } from "../use-auth";

describe("useAuth without configureAuth", () => {
  it("throws a clear error", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(renderHook(() => useAuth())).rejects.toThrow("Call configureAuth() at startup before using useAuth().");

    consoleError.mockRestore();
  });
});
