import { BaseSwitch } from "@amps-ui";

import { useAppearance } from "../service";

export function DarkModeSwitch() {
  const { isDarkMode, setDarkMode } = useAppearance();

  return <BaseSwitch label="Dark mode" value={isDarkMode} onValueChange={setDarkMode} />;
}
