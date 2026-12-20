import { StyleSheet } from "react-native";

import { BaseChip, BaseList, SPACING } from "@amps-ui";
import { CITY_LABELS, type Station } from "@features/stations";

import { ISSUE_CATEGORY_LABELS, ISSUE_LIST_SCOPE_LABELS, ISSUE_SEVERITY_LABELS, ISSUE_SOURCE_LABELS, ISSUE_STATUS_LABELS } from "../service";
import type { ModalFilters } from "./filters-modal";

type FilterKey = keyof ModalFilters;

const FILTERS: { key: FilterKey; name: string; labels: Record<string, string> }[] = [
  { key: "scope", name: "my issues", labels: ISSUE_LIST_SCOPE_LABELS },
  { key: "status", name: "status", labels: ISSUE_STATUS_LABELS },
  { key: "severity", name: "severity", labels: ISSUE_SEVERITY_LABELS },
  { key: "category", name: "category", labels: ISSUE_CATEGORY_LABELS },
  { key: "source", name: "source", labels: ISSUE_SOURCE_LABELS },
  { key: "city", name: "city", labels: CITY_LABELS },
];

const CLEAR_ALL = "clear-all";

export type ActiveFiltersProps = {
  filters: ModalFilters;
  stations: readonly Station[];
  onRemove(key: FilterKey): void;
  onClearAll(): void;
};

export function ActiveFilters({ filters, stations, onRemove, onClearAll }: ActiveFiltersProps) {
  const stationLabels = Object.fromEntries(stations.map((station) => [station.id, station.name]));
  const active = [...FILTERS, { key: "stationId" as const, name: "station", labels: stationLabels }].flatMap(({ key, name, labels }) => {
    const value = filters[key];
    return value === undefined ? [] : [{ key, name, label: labels[value] ?? String(value) }];
  });
  if (active.length === 0) return null;

  return (
    <BaseList
      horizontal
      data={[...active, { key: CLEAR_ALL, name: "", label: "Clear all" }]}
      keyExtractor={(item) => item.key}
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.chips}
      accessibilityLabel="Applied filters"
      renderItem={({ item }) =>
        item.key === CLEAR_ALL ? (
          <BaseChip label={item.label} accessibilityLabel="Clear all filters" onPress={onClearAll} />
        ) : (
          <BaseChip
            label={item.label}
            selected
            accessibilityLabel={`Remove ${item.name} filter: ${item.label}`}
            onRemove={() => onRemove(item.key as FilterKey)}
          />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  // A ScrollView grows by default; this row should only be as tall as its chips.
  row: {
    flexGrow: 0,
  },
  chips: {
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
});
