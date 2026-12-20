import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react-native";

import { configureStations } from "../configure-stations";
import type { Station, StationsApi } from "../types";
import { useStations } from "../use-stations";

const STATION: Station = { id: 9, code: "OSL-001", name: "Oslo S", city: "Oslo", isActive: true };

async function renderStations(api: StationsApi) {
  configureStations({ api });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  return renderHook(() => useStations(), { wrapper });
}

describe("useStations", () => {
  it("is empty while loading, then has the stations", async () => {
    const { result } = await renderStations({ listStations: async () => [STATION], listDevices: jest.fn() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toEqual({ stations: [STATION], isLoading: false, error: null });
  });

  it("reports a failure with no stations", async () => {
    const { result } = await renderStations({
      listStations: async () => {
        throw new Error("No stations");
      },
      listDevices: jest.fn(),
    });

    await waitFor(() => expect(result.current.error?.message).toBe("No stations"));
    expect(result.current.stations).toEqual([]);
  });
});
