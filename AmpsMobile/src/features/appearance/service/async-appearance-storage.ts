import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AppearanceStorage, ColorSchemeChoice } from "./types";

const STORAGE_KEY = "amps.appearance.colorScheme";

function isColorSchemeChoice(value: unknown): value is ColorSchemeChoice {
  return value === "light" || value === "dark";
}

export function createAsyncAppearanceStorage(): AppearanceStorage {
  return {
    async load() {
      const value = await AsyncStorage.getItem(STORAGE_KEY);
      return isColorSchemeChoice(value) ? value : null;
    },
    async save(choice) {
      await AsyncStorage.setItem(STORAGE_KEY, choice);
    },
  };
}
