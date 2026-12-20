import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react-native";

import { configureStations } from "../configure-stations";
import type { Device, StationsApi } from "../types";
import { useStationDevices } from "../use-station-devices";

const DEVICE: Device = { id: 81, stationId: 9, serialNumber: "LU-100021", model: "Luna", isActive: true };

async function renderDevices(stationId: number | undefined, api: StationsApi) {
  configureStations({ api });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  return renderHook(() => useStationDevices(stationId), { wrapper });
}

describe("useStationDevices", () => {
  it("loads nothing until a station is given", async () => {
    const listDevices = jest.fn(async () => [DEVICE]);
    const { result } = await renderDevices(undefined, { listStations: jest.fn(), listDevices });

    expect(result.current).toEqual({ devices: [], isLoading: false, error: null });
    expect(listDevices).not.toHaveBeenCalled();
  });

  it("loads the given station's devices", async () => {
    const listDevices = jest.fn(async () => [DEVICE]);
    const { result } = await renderDevices(9, { listStations: jest.fn(), listDevices });

    await waitFor(() => expect(result.current.devices).toEqual([DEVICE]));
    expect(listDevices).toHaveBeenCalledWith(9);
    expect(result.current.isLoading).toBe(false);
  });
});
