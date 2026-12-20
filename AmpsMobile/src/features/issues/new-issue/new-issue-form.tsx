import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, type DefaultValues, useForm, useWatch } from "react-hook-form";
import { StyleSheet } from "react-native";

import { BaseButton, BaseSelect, type BaseSelectOption, BaseText, BaseTextField, BaseView, SPACING } from "@amps-ui";
import { DEVICE_MODEL_LABELS, useStationDevices, useStations } from "@features/stations";
import { ApiError } from "@utils";

import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_SOURCE_LABELS,
  type NewIssue,
} from "../service";
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from "../issue-form";
import { newIssueSchema, type NewIssueFormInput, type NewIssueFormValues } from "./new-issue-schema";

const DESCRIPTION_MIN_HEIGHT = 112;

const toOptions = <T extends string>(labels: Record<T, string>): BaseSelectOption<T>[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const CATEGORY_OPTIONS = toOptions(ISSUE_CATEGORY_LABELS);
const SOURCE_OPTIONS = toOptions(ISSUE_SOURCE_LABELS);
const SEVERITY_OPTIONS = toOptions(ISSUE_SEVERITY_LABELS);

// Category, severity, station and device start unchosen; the schema requires them.
const DEFAULT_VALUES: DefaultValues<NewIssueFormInput> = { title: "", description: "", source: "Inspection" };

const FIELD_NAMES: Record<keyof NewIssueFormInput, string> = {
  title: "title",
  description: "description",
  category: "category",
  severity: "severity",
  source: "source",
  stationId: "station",
  deviceId: "device",
};

// The API's field-error codes, keyed by its snake_case field names.
const FIELD_ERROR_MESSAGES: Record<string, string> = {
  INVALID_DEVICE: "This device can't be used. Choose another one.",
  INACTIVE_STATION: "This station is inactive. Choose another one.",
};
const FORM_FIELDS: Record<string, keyof NewIssueFormInput> = {
  title: "title",
  description: "description",
  category: "category",
  source: "source",
  severity: "severity",
  device_id: "deviceId",
};

export type NewIssueFormProps = {
  onSubmit(issue: NewIssue): Promise<unknown>;
  isOffline?: boolean;
};

export function NewIssueForm({ onSubmit, isOffline = false }: NewIssueFormProps) {
  const { stations } = useStations();
  const { control, handleSubmit, resetField, setError, formState } = useForm<NewIssueFormInput, unknown, NewIssueFormValues>({
    resolver: zodResolver(newIssueSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const stationId = useWatch({ control, name: "stationId" });
  const check = newIssueSchema.safeParse(useWatch({ control }));
  const missing = check.success ? [] : [...new Set(check.error.issues.map((issue) => FIELD_NAMES[issue.path[0] as keyof NewIssueFormInput]))];
  const { devices } = useStationDevices(stationId);
  const { errors, isSubmitting } = formState;

  const stationOptions = stations
    .filter((station) => station.isActive)
    .map((station) => ({ value: station.id, label: station.name }));
  const deviceOptions = devices
    .filter((device) => device.isActive)
    .map((device) => ({ value: device.id, label: `${device.serialNumber} · ${DEVICE_MODEL_LABELS[device.model]}` }));

  const submit = handleSubmit(async ({ title, description, category, source, severity, deviceId }) => {
    try {
      await onSubmit({ title, description, category, source, severity, deviceId });
    } catch (cause) {
      showServerError(cause);
    }
  });

  function showServerError(cause: unknown) {
    if (cause instanceof ApiError && cause.kind === "validation") {
      const fields = Object.entries(cause.fieldErrors).filter(([field]) => FORM_FIELDS[field] !== undefined);
      for (const [field, [code]] of fields) {
        setError(FORM_FIELDS[field], { message: FIELD_ERROR_MESSAGES[code] ?? code });
      }
      if (fields.length > 0) return;
    }
    setError("root", { message: cause instanceof Error ? cause.message : "Couldn't create the issue. Try again." });
  }

  return (
    <BaseView gap="lg">
      <Controller
        control={control}
        name="title"
        render={({ field }) => (
          <BaseTextField
            label="Title"
            placeholder="e.g. Damaged connector"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            maxLength={TITLE_MAX_LENGTH}
            returnKeyType="next"
            error={errors.title?.message}
            editable={!isSubmitting}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <BaseTextField
            label="Description (optional)"
            placeholder="What did you find, and what did you do?"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            maxLength={DESCRIPTION_MAX_LENGTH}
            multiline
            error={errors.description?.message}
            editable={!isSubmitting}
            style={styles.description}
          />
        )}
      />
      <Controller
        control={control}
        name="category"
        render={({ field }) => (
          <BaseSelect
            label="Category"
            placeholder="Choose a category"
            options={CATEGORY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            error={errors.category?.message}
            disabled={isSubmitting}
          />
        )}
      />
      <Controller
        control={control}
        name="severity"
        render={({ field }) => (
          <BaseSelect
            label="Severity"
            placeholder="Choose a severity"
            options={SEVERITY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            error={errors.severity?.message}
            disabled={isSubmitting}
          />
        )}
      />
      <Controller
        control={control}
        name="source"
        render={({ field }) => (
          <BaseSelect
            label="Source"
            placeholder="Choose a source"
            options={SOURCE_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            error={errors.source?.message}
            disabled={isSubmitting}
          />
        )}
      />
      <Controller
        control={control}
        name="stationId"
        render={({ field }) => (
          <BaseSelect
            label="Station"
            placeholder="Choose a station"
            options={stationOptions}
            value={field.value}
            onChange={(id) => {
              if (id !== field.value) resetField("deviceId");
              field.onChange(id);
            }}
            error={errors.stationId?.message}
            disabled={isSubmitting}
          />
        )}
      />
      <Controller
        control={control}
        name="deviceId"
        render={({ field }) => (
          <BaseSelect
            label="Device"
            placeholder={stationId === undefined ? "Choose a station first" : "Choose a device"}
            options={deviceOptions}
            value={field.value}
            onChange={field.onChange}
            error={stationId === undefined ? undefined : errors.deviceId?.message}
            disabled={isSubmitting || stationId === undefined}
          />
        )}
      />

      {isOffline && isSubmitting && (
        <BaseText color="textMuted" accessibilityRole="alert">
          {"You're offline. The issue is sent as soon as you're back online."}
        </BaseText>
      )}
      {errors.root && (
        <BaseText color="danger" accessibilityRole="alert">
          {errors.root.message}
        </BaseText>
      )}
      <BaseButton title="Create issue" loading={isSubmitting} disabled={missing.length > 0} onPress={() => void submit()} />
      {missing.length > 0 && (
        <BaseText variant="caption" color="textMuted" align="center">
          {`Still needed: ${missing.join(", ")}`}
        </BaseText>
      )}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  description: {
    minHeight: DESCRIPTION_MIN_HEIGHT,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    textAlignVertical: "top",
  },
});
