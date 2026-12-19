import { Appearance } from "react-native";

import type { AppearanceStorage, ColorSchemeChoice } from "./types";

export type AppearanceService = {
  restore(): Promise<void>;
  setDarkMode(isDarkMode: boolean): Promise<void>;
};

export type AppearanceServiceDeps = {
  storage: AppearanceStorage;
  applyColorScheme?: (choice: ColorSchemeChoice) => void;
};

export function createAppearanceService({
  storage,
  applyColorScheme = Appearance.setColorScheme,
}: AppearanceServiceDeps): AppearanceService {
  return {
    async restore() {
      const choice = await storage.load().catch(() => null);
      if (choice !== null) applyColorScheme(choice);
    },

    async setDarkMode(isDarkMode) {
      const choice: ColorSchemeChoice = isDarkMode ? "dark" : "light";
      applyColorScheme(choice);
      // Best effort: the change already applies to this session even if it can't be saved.
      await storage.save(choice).catch(() => undefined);
    },
  };
}
