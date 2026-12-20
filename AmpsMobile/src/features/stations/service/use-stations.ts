import { useQuery } from "@tanstack/react-query";

import { getStationsApi } from "./configure-stations";
import type { Station } from "./types";

export const STATIONS_QUERY_KEY = ["stations"] as const;
export const stationDevicesQueryKey = (stationId: number) => [...STATIONS_QUERY_KEY, stationId, "devices"] as const;

export type UseStationsResult = {
  stations: Station[];
  isLoading: boolean;
  error: Error | null;
};

export function useStations(): UseStationsResult {
  const api = getStationsApi();
  const query = useQuery({
    queryKey: STATIONS_QUERY_KEY,
    queryFn: () => api.listStations(),
    // Stations change rarely; a session never needs to reload them.
    staleTime: Infinity,
  });

  return { stations: query.data ?? [], isLoading: query.isPending, error: query.error };
}
