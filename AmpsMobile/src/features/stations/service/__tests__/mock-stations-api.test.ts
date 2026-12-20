import { MOCK_DEVICES, MOCK_STATIONS } from "../mock";
import { createMockStationsApi } from "../mock-stations-api";

describe("createMockStationsApi", () => {
  it("lists the seeded stations and devices by default", async () => {
    const api = createMockStationsApi();

    expect(await api.listStations()).toEqual(MOCK_STATIONS);
    expect(await api.listDevices(1)).toHaveLength(10);
  });

  it("lists only the given station's devices", async () => {
    const api = createMockStationsApi({
      devices: [
        { id: 1, stationId: 1, serialNumber: "A2-100001", model: "Aura2", isActive: true },
        { id: 2, stationId: 2, serialNumber: "LU-100001", model: "Luna", isActive: true },
      ],
    });

    expect(await api.listDevices(2)).toEqual([expect.objectContaining({ id: 2, stationId: 2 })]);
    expect(await api.listDevices(99)).toEqual([]);
  });
});

describe("mock data", () => {
  it("gives every device a known station and every station devices", () => {
    const stationIds = new Set(MOCK_STATIONS.map((station) => station.id));

    expect(MOCK_DEVICES.every((device) => stationIds.has(device.stationId))).toBe(true);
    expect(MOCK_STATIONS.every((station) => MOCK_DEVICES.some((device) => device.stationId === station.id))).toBe(true);
  });

  it("has unique ids, codes and serial numbers", () => {
    const unique = (values: unknown[]) => new Set(values).size === values.length;

    expect(unique(MOCK_STATIONS.map((station) => station.id))).toBe(true);
    expect(unique(MOCK_STATIONS.map((station) => station.code))).toBe(true);
    expect(unique(MOCK_DEVICES.map((device) => device.id))).toBe(true);
    expect(unique(MOCK_DEVICES.map((device) => device.serialNumber))).toBe(true);
  });

  it("makes the devices of an inactive station inactive", () => {
    const inactive = MOCK_STATIONS.filter((station) => !station.isActive).map((station) => station.id);

    expect(inactive).toEqual([6]);
    expect(MOCK_DEVICES.filter((device) => inactive.includes(device.stationId)).every((device) => !device.isActive)).toBe(true);
  });
});
