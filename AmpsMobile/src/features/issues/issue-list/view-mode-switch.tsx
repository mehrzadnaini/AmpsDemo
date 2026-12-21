import { StyleSheet } from "react-native";

import { BaseChip, BaseText, BaseView, SPACING } from "@amps-ui";

export type ViewMode = "cards" | "table";

const VIEW_MODE_LABELS: Record<ViewMode, string> = {
  cards: "Cards",
  table: "Table",
};

export type ViewModeSwitchProps = {
  value: ViewMode;
  onChange(value: ViewMode): void;
};

export function ViewModeSwitch({ value, onChange }: ViewModeSwitchProps) {
  return (
    <BaseView row gap="sm" accessibilityRole="radiogroup" accessibilityLabel="Display mode" style={styles.switch}>
      <BaseText variant="caption" color="textMuted" importantForAccessibility="no" accessibilityElementsHidden>
        Display mode:
      </BaseText>
      {(Object.keys(VIEW_MODE_LABELS) as ViewMode[]).map((mode) => (
        <BaseChip
          key={mode}
          label={VIEW_MODE_LABELS[mode]}
          selected={value === mode}
          onPress={() => onChange(mode)}
        />
      ))}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  switch: {
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
  },
});
