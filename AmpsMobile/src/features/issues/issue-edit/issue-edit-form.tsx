import { zodResolver } from "@hookform/resolvers/zod";
import { usePreventRemove } from "expo-router";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, StyleSheet } from "react-native";

import {
  BaseButton,
  type BaseSelectOption,
  BaseSelect,
  BaseScrollView,
  BaseText,
  BaseTextField,
  BaseView,
  SEPARATOR_WIDTH,
  SPACING,
  useTheme,
} from "@amps-ui";
import { ApiError } from "@utils";

import {
  DESCRIPTION_MAX_LENGTH,
  RESOLUTION_NOTE_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from "../issue-form";
import {
  ISSUE_SEVERITY_LABELS,
  ISSUE_STATUS_LABELS,
  type IssueDetails,
  useUpdateIssue,
} from "../service";
import {
  issueEditSchema,
  type IssueEditInput,
  type IssueEditValues,
} from "./issue-edit-schema";

const TEXT_AREA_MIN_HEIGHT = 112;

const toOptions = <T extends string>(
  labels: Record<T, string>,
): BaseSelectOption<T>[] =>
  (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));

const SEVERITY_OPTIONS = toOptions(ISSUE_SEVERITY_LABELS);
const STATUS_OPTIONS = toOptions(ISSUE_STATUS_LABELS);

// The API's snake_case field names, mapped to this form's fields.
const FORM_FIELDS: Record<string, keyof IssueEditInput> = {
  title: "title",
  description: "description",
  severity: "severity",
  status: "status",
  resolution_note: "resolutionNote",
};

const CONFLICT_MESSAGE =
  "Someone else changed this issue while you were editing. Reload it to see their changes, then edit again.";

export type IssueEditFormProps = {
  details: IssueDetails;
  /** Leaves the form: after a save, on Abort, or on any other way back (asked first when there are changes). */
  onLeave(): void;
  /** Loads the issue again, after a conflict. */
  onReload(): void;
};

export function IssueEditForm({
  details,
  onLeave,
  onReload,
}: IssueEditFormProps) {
  const { colors } = useTheme();
  // Fixed when editing starts: a background refetch mustn't move the version, or a save could overwrite someone else's change.
  const [original] = useState(details);
  const { issue } = original;
  const updateIssue = useUpdateIssue(issue.id);
  const { control, handleSubmit, setError, formState } = useForm<
    IssueEditInput,
    unknown,
    IssueEditValues
  >({
    resolver: zodResolver(issueEditSchema),
    defaultValues: {
      title: issue.title,
      description: original.description ?? "",
      severity: issue.severity,
      status: issue.status,
      resolutionNote: original.resolutionNote ?? "",
    },
  });
  const status = useWatch({ control, name: "status" });
  const isValid = issueEditSchema.safeParse(useWatch({ control })).success;
  const { errors, isDirty, isSubmitting } = formState;
  const isConflict = errors.root?.type === "conflict";

  const [isLeaving, setLeaving] = useState(false);
  const allowLeaving = usePreventRemove(
    isDirty && !isSubmitting && !isLeaving,
    ({ repeat }) => {
      Alert.alert(
        "Discard your changes?",
        "Your edits to this issue won't be saved.",
        [
          { text: "Keep editing", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: repeat },
        ],
      );
    },
  );
  const leave = () => {
    setLeaving(true);
    allowLeaving();
    onLeave();
  };

  const save = handleSubmit(async (values) => {
    try {
      await updateIssue.mutateAsync({
        ...values,
        category: issue.category,
        assignedToId: issue.assignedTo?.id ?? null,
        version: issue.version,
      });
      leave();
    } catch (cause) {
      showServerError(cause);
    }
  });

  function showServerError(cause: unknown) {
    if (cause instanceof ApiError && cause.kind === "conflict") {
      setError("root", { type: "conflict", message: CONFLICT_MESSAGE });
      return;
    }
    if (cause instanceof ApiError && cause.kind === "validation") {
      const fields = Object.entries(cause.fieldErrors).filter(
        ([field]) => FORM_FIELDS[field] !== undefined,
      );
      for (const [field, [message]] of fields)
        setError(FORM_FIELDS[field], { message });
      if (fields.length > 0) return;
    }
    setError("root", {
      message:
        cause instanceof Error
          ? cause.message
          : "Couldn't save the issue. Try again.",
    });
  }

  return (
    <>
      <BaseScrollView
        background="background"
        padding="lg"
        gap="lg"
        style={styles.fields}
      >
        <Controller
          control={control}
          name="title"
          render={({ field }) => (
            <BaseTextField
              label="Title"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              maxLength={TITLE_MAX_LENGTH}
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
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              maxLength={DESCRIPTION_MAX_LENGTH}
              multiline
              error={errors.description?.message}
              editable={!isSubmitting}
              style={styles.textArea}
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
          name="status"
          render={({ field }) => (
            <BaseSelect
              label="Status"
              placeholder="Choose a status"
              options={STATUS_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              error={errors.status?.message}
              disabled={isSubmitting}
            />
          )}
        />
        {status === "Resolved" && (
          <Controller
            control={control}
            name="resolutionNote"
            render={({ field }) => (
              <BaseTextField
                label="Resolution note (optional)"
                placeholder="What fixed it?"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                maxLength={RESOLUTION_NOTE_MAX_LENGTH}
                multiline
                error={errors.resolutionNote?.message}
                editable={!isSubmitting}
                style={styles.textArea}
              />
            )}
          />
        )}
        {errors.root && (
          <BaseView gap="sm">
            <BaseText color="danger" accessibilityRole="alert">
              {errors.root.message}
            </BaseText>
            {isConflict && (
              <BaseButton
                title="Reload issue"
                variant="secondary"
                onPress={() => {
                  onReload();
                  leave();
                }}
              />
            )}
          </BaseView>
        )}
      </BaseScrollView>

      <BaseView
        row
        gap="md"
        padding="lg"
        background="background"
        style={[styles.actions, { borderColor: colors.separator }]}
      >
        <BaseButton
          title="Abort"
          variant="secondary"
          onPress={onLeave}
          disabled={isSubmitting}
          style={styles.action}
        />
        <BaseButton
          title="Save"
          onPress={() => void save()}
          loading={isSubmitting}
          disabled={!isDirty || !isValid || isConflict}
          style={styles.action}
        />
      </BaseView>
    </>
  );
}

const styles = StyleSheet.create({
  fields: {
    flex: 1,
  },
  textArea: {
    minHeight: TEXT_AREA_MIN_HEIGHT,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    textAlignVertical: "top",
  },
  actions: {
    borderTopWidth: SEPARATOR_WIDTH,
  },
  action: {
    flex: 1,
  },
});
