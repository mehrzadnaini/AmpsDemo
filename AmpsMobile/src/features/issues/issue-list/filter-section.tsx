import { StyleSheet } from "react-native";

import { BaseChip, BaseText, BaseView } from "@amps-ui";

export type FilterOption<T extends string | number> = { value: T; label: string };

export function labelOptions<T extends string>(labels: Record<T, string>): FilterOption<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

export type FilterSectionProps<T extends string | number> = {
  title: string;
  options: readonly FilterOption<T>[];
  value: T | undefined;
  onChange(value: T | undefined): void;
};

export function FilterSection<T extends string | number>({
  title,
  options,
  value,
  onChange,
}: FilterSectionProps<T>) {
  return (
    <BaseView
      gap="sm"
      accessibilityRole="radiogroup"
      accessibilityLabel={title}
      style={styles.container}
    >
      <BaseText variant="caption" color="textMuted">
        {title}
      </BaseText>
      <BaseView row gap="sm" style={styles.chips}>
        <BaseChip
          label="Any"
          accessibilityLabel={`Any ${title.toLowerCase()}`}
          selected={value === undefined}
          onPress={() => onChange(undefined)}
        />
        {options.map((option) => (
          <BaseChip
            key={option.value}
            label={option.label}
            selected={value === option.value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </BaseView>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  chips: {
    flexWrap: "wrap",
  },
});
