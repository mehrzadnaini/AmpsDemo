import { Host, Switch } from "@expo/ui";
import { StyleSheet } from "react-native";

import { useTheme } from "../../theme";

export type BaseSwitchProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

export function BaseSwitch({ label, value, onValueChange, disabled = false }: BaseSwitchProps) {
  const { scheme } = useTheme();

  return (
    <Host matchContents={{ vertical: true }} colorScheme={scheme} style={styles.host}>
      <Switch label={label} value={value} onValueChange={onValueChange} disabled={disabled} />
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    alignSelf: "stretch",
  },
});
