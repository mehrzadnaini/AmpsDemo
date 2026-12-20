import type { StationsApi } from "./types";

let activeApi: StationsApi | null = null;

/** Sets the API the station hooks use. Call once at startup; tests call it with a fake. */
export function configureStations({ api }: { api: StationsApi }): void {
  activeApi = api;
}

export function getStationsApi(): StationsApi {
  if (activeApi === null) {
    throw new Error("Call configureStations() at startup before using the station hooks.");
  }
  return activeApi;
}
