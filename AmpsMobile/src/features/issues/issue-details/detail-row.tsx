import { StyleSheet } from "react-native";

import { BaseText, BaseView } from "@amps-ui";

type DetailRowProps = { label: string; value: string };

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <BaseView
      row
      gap="md"
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={styles.row}
    >
      <BaseText color="textMuted">{label}</BaseText>
      <BaseText align="right" style={styles.value}>
        {value}
      </BaseText>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  value: {
    flex: 1,
  },
});
