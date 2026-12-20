import { useQuery } from "@tanstack/react-query";

import { getStationsApi } from "./configure-stations";
import type { Device } from "./types";
import { stationDevicesQueryKey } from "./use-stations";

export type UseStationDevicesResult = {
  devices: Device[];
  isLoading: boolean;
  error: Error | null;
};

/** A station's devices; empty and not loading until a station is given. */
export function useStationDevices(stationId: number | undefined): UseStationDevicesResult {
  const api = getStationsApi();
  const query = useQuery({
    queryKey: stationDevicesQueryKey(stationId ?? 0),
    queryFn: () => api.listDevices(stationId ?? 0),
    enabled: stationId !== undefined,
    staleTime: Infinity,
  });

  return { devices: query.data ?? [], isLoading: stationId !== undefined && query.isPending, error: query.error };
}
