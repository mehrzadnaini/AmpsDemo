import { act, renderHook } from "@testing-library/react-native";

import { useDebouncedValue } from "../use-debounced-value";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("useDebouncedValue", () => {
  it("returns the latest value only after it has been unchanged for the delay", async () => {
    const { result, rerender } = await renderHook(({ value }: { value: string }) => useDebouncedValue(value, 300), {
      initialProps: { value: "c" },
    });

    await rerender({ value: "ca" });
    await act(async () => jest.advanceTimersByTime(200));
    await rerender({ value: "cab" });
    await act(async () => jest.advanceTimersByTime(200));
    expect(result.current).toBe("c");

    await act(async () => jest.advanceTimersByTime(100));
    expect(result.current).toBe("cab");
  });
});
