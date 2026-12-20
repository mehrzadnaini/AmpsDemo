import { StatusBar } from "expo-status-bar";

import { useTheme } from "../../theme";

/** Dark status bar icons on the light theme, light ones on the dark theme. Mount once, at the app's root. */
export function BaseStatusBar() {
  const { scheme } = useTheme();

  return <StatusBar style={scheme === "dark" ? "light" : "dark"} />;
}
