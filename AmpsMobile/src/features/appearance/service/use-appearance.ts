import { useColorScheme } from "react-native";

import { getAppearanceService } from "./configure-appearance";

export type UseAppearanceResult = {
  isDarkMode: boolean;
  setDarkMode(isDarkMode: boolean): Promise<void>;
};

export function useAppearance(): UseAppearanceResult {
  const service = getAppearanceService();
  const isDarkMode = useColorScheme() === "dark";

  return { isDarkMode, setDarkMode: service.setDarkMode };
}
