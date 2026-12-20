import { MOCK_DEVICES, MOCK_STATIONS } from "./mock";
import type { Device, Station, StationsApi } from "./types";

export type MockStationsApiData = {
  stations?: readonly Station[];
  devices?: readonly Device[];
};

// TODO: add an HTTP StationsApi and use it in _layout.tsx once the backend has stations and devices endpoints.
export function createMockStationsApi({ stations = MOCK_STATIONS, devices = MOCK_DEVICES }: MockStationsApiData = {}): StationsApi {
  return {
    listStations: async () => [...stations],
    listDevices: async (stationId) => devices.filter((device) => device.stationId === stationId),
  };
}
