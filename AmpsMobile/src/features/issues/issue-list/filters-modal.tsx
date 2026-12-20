import { useState } from "react";
import { StyleSheet } from "react-native";

import { BaseButton, BaseModal, BaseSelect, BaseView } from "@amps-ui";
import { CITY_LABELS, type Station } from "@features/stations";

import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_LIST_SCOPE_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_SOURCE_LABELS,
  ISSUE_STATUS_LABELS,
  type City,
  type IssueFilters,
} from "../service";
import { FilterSection, labelOptions } from "./filter-section";

export type ModalFilters = Pick<IssueFilters, "scope" | "status" | "severity" | "category" | "source" | "city" | "stationId">;

export type FiltersModalProps = {
  visible: boolean;
  filters: ModalFilters;
  stations: readonly Station[];
  onApply(filters: ModalFilters): void;
  onClose(): void;
};

const SCOPE_OPTIONS = labelOptions(ISSUE_LIST_SCOPE_LABELS);
const STATUS_OPTIONS = labelOptions(ISSUE_STATUS_LABELS);
const SEVERITY_OPTIONS = labelOptions(ISSUE_SEVERITY_LABELS);
const CATEGORY_OPTIONS = labelOptions(ISSUE_CATEGORY_LABELS);
const SOURCE_OPTIONS = labelOptions(ISSUE_SOURCE_LABELS);
const CITY_OPTIONS = labelOptions(CITY_LABELS);

/** Edits a draft; nothing changes in the list until Apply. Mount it with a new key each time it opens to start from the applied filters. */
export function FiltersModal({ visible, filters, stations, onApply, onClose }: FiltersModalProps) {
  const [draft, setDraft] = useState<ModalFilters>(filters);
  const update = (change: Partial<ModalFilters>) => setDraft((current) => ({ ...current, ...change }));
  const stationOptions = stations
    .filter((station) => draft.city === undefined || station.city === draft.city)
    .map((station) => ({ value: station.id, label: station.name }));

  const changeCity = (city: City | undefined) => {
    const station = stations.find((candidate) => candidate.id === draft.stationId);
    const keepsStation = city === undefined || station?.city === city;
    update({ city, stationId: keepsStation ? draft.stationId : undefined });
  };

  return (
    <BaseModal
      visible={visible}
      title="Filters"
      onClose={onClose}
      footer={
        <>
          <BaseButton title="Reset" variant="secondary" onPress={() => setDraft({})} style={styles.action} />
          <BaseButton title="Apply" onPress={() => onApply(draft)} style={styles.action} />
        </>
      }
    >
      <FilterSection title="My issues" options={SCOPE_OPTIONS} value={draft.scope} onChange={(scope) => update({ scope })} />
      <FilterSection title="Status" options={STATUS_OPTIONS} value={draft.status} onChange={(status) => update({ status })} />
      <FilterSection title="Severity" options={SEVERITY_OPTIONS} value={draft.severity} onChange={(severity) => update({ severity })} />
      <FilterSection title="Category" options={CATEGORY_OPTIONS} value={draft.category} onChange={(category) => update({ category })} />
      <FilterSection title="Source" options={SOURCE_OPTIONS} value={draft.source} onChange={(source) => update({ source })} />
      <BaseView gap="md">
        <BaseSelect<City>
          label="City"
          placeholder="Any city"
          options={CITY_OPTIONS}
          value={draft.city}
          onChange={changeCity}
          onClear={() => changeCity(undefined)}
        />
        {stationOptions.length > 0 && (
          <BaseSelect
            label="Station"
            placeholder="Any station"
            options={stationOptions}
            value={draft.stationId}
            onChange={(stationId) => update({ stationId })}
            onClear={() => update({ stationId: undefined })}
          />
        )}
      </BaseView>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
  },
});
