import { onlineManager } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";

import { useIsOnline } from "../use-is-online";

afterEach(() => onlineManager.setOnline(true));

describe("useIsOnline", () => {
  it("follows TanStack Query's online state", async () => {
    const { result } = await renderHook(() => useIsOnline());
    expect(result.current).toBe(true);

    await act(async () => onlineManager.setOnline(false));
    expect(result.current).toBe(false);

    await act(async () => onlineManager.setOnline(true));
    expect(result.current).toBe(true);
  });
});
