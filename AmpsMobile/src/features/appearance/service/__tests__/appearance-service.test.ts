import { createAppearanceService } from "../appearance-service";
import type { AppearanceStorage, ColorSchemeChoice } from "../types";

function createMemoryStorage(initial: ColorSchemeChoice | null = null) {
  const storage: AppearanceStorage & { current: ColorSchemeChoice | null } = {
    current: initial,
    load: jest.fn(async () => storage.current),
    save: jest.fn(async (choice: ColorSchemeChoice) => {
      storage.current = choice;
    }),
  };
  return storage;
}

describe("createAppearanceService", () => {
  it("applies the saved colour scheme on restore", async () => {
    const applyColorScheme = jest.fn();
    const service = createAppearanceService({ storage: createMemoryStorage("dark"), applyColorScheme });

    await service.restore();

    expect(applyColorScheme).toHaveBeenCalledWith("dark");
  });

  it("keeps following the phone when nothing was saved", async () => {
    const applyColorScheme = jest.fn();
    const service = createAppearanceService({ storage: createMemoryStorage(), applyColorScheme });

    await service.restore();

    expect(applyColorScheme).not.toHaveBeenCalled();
  });

  it("keeps following the phone when the saved choice can't be read", async () => {
    const applyColorScheme = jest.fn();
    const storage = createMemoryStorage();
    storage.load = jest.fn().mockRejectedValue(new Error("Storage unavailable"));
    const service = createAppearanceService({ storage, applyColorScheme });

    await service.restore();

    expect(applyColorScheme).not.toHaveBeenCalled();
  });

  it.each([
    [true, "dark"],
    [false, "light"],
  ] as const)("setDarkMode(%s) applies and saves %s", async (isDarkMode, choice) => {
    const applyColorScheme = jest.fn();
    const storage = createMemoryStorage();
    const service = createAppearanceService({ storage, applyColorScheme });

    await service.setDarkMode(isDarkMode);

    expect(applyColorScheme).toHaveBeenCalledWith(choice);
    expect(storage.current).toBe(choice);
  });

  it("still applies the change when it can't be saved", async () => {
    const applyColorScheme = jest.fn();
    const storage = createMemoryStorage();
    storage.save = jest.fn().mockRejectedValue(new Error("Storage full"));
    const service = createAppearanceService({ storage, applyColorScheme });

    await expect(service.setDarkMode(true)).resolves.toBeUndefined();

    expect(applyColorScheme).toHaveBeenCalledWith("dark");
  });
});
