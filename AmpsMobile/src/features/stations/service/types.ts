export type City = "Stockholm" | "Gothenburg" | "Malmo" | "Oslo" | "Copenhagen";
export type DeviceModel = "Luna" | "Dawn" | "DawnProfessional" | "Aura2";

export const CITY_LABELS: Record<City, string> = {
  Stockholm: "Stockholm",
  Gothenburg: "Gothenburg",
  Malmo: "Malmö",
  Oslo: "Oslo",
  Copenhagen: "Copenhagen",
};

export const DEVICE_MODEL_LABELS: Record<DeviceModel, string> = {
  Luna: "Luna",
  Dawn: "Dawn",
  DawnProfessional: "Dawn Professional",
  Aura2: "Aura 2",
};

export type Station = {
  id: number;
  code: string;
  name: string;
  city: City;
  isActive: boolean;
};

export type Device = {
  id: number;
  stationId: number;
  serialNumber: string;
  model: DeviceModel;
  isActive: boolean;
};

export type StationsApi = {
  listStations(): Promise<Station[]>;
  listDevices(stationId: number): Promise<Device[]>;
};
