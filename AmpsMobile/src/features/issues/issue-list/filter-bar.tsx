import { StyleSheet } from "react-native";

import {
  BaseButton,
  BaseTextField,
  BaseView,
  SPACING,
} from "@amps-ui";

const FILTER_ICON = { ios: "line.3.horizontal.decrease", android: "filter_list" } as const;

export type FilterBarProps = {
  search: string;
  activeFilterCount: number;
  onSearchChange(search: string): void;
  onOpenFilters(): void;
};

export function FilterBar({
  search,
  activeFilterCount,
  onSearchChange,
  onOpenFilters,
}: FilterBarProps) {
  const hasFilters = activeFilterCount > 0;

  return (
    <BaseView row gap="sm" style={styles.bar}>
      <BaseView style={styles.search}>
        <BaseTextField
          label="Search"
          placeholder="Title or description"
          value={search}
          onChangeText={onSearchChange}
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </BaseView>
      <BaseButton
        title={hasFilters ? `Filters (${activeFilterCount})` : "Filters"}
        icon={FILTER_ICON}
        variant={hasFilters ? "primary" : "secondary"}
        accessibilityLabel={
          hasFilters ? `Filters, ${activeFilterCount} active` : "Filters"
        }
        onPress={onOpenFilters}
      />
    </BaseView>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: "flex-end",
    paddingHorizontal: SPACING.lg,
  },
  search: {
    flex: 1,
  },
});
