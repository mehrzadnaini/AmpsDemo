import { useState } from "react";
import { StyleSheet } from "react-native";

import {
  type BaseSelectOption,
  BaseButton,
  BaseModal,
  BaseSelect,
  BaseText,
  BaseTextField,
  BaseView,
} from "@amps-ui";
import { ApiError } from "@utils";

import {
  ISSUE_DELETE_REASON_LABELS,
  type IssueDeleteReason,
  type IssueDeletion,
} from "../service";

const NOTE_MAX_LENGTH = 500;
// The API's codes for the note field, in words; the form already blocks the case, so this is a fallback.
const NOTE_ERROR_MESSAGES: Record<string, string> = {
  DELETE_NOTE_REQUIRED: "Add a note that explains the reason.",
};

const REASON_OPTIONS: BaseSelectOption<IssueDeleteReason>[] = (
  Object.keys(ISSUE_DELETE_REASON_LABELS) as IssueDeleteReason[]
).map((value) => ({ value, label: ISSUE_DELETE_REASON_LABELS[value] }));

type DeleteIssueModalProps = {
  visible: boolean;
  isDeleting: boolean;
  /** The failed delete, shown in the sheet so the user can change the reason and retry. */
  error: Error | null;
  onCancel(): void;
  onDelete(deletion: IssueDeletion): void;
};

/** Asks why the issue is being deleted before deleting it. Remount it (new key) each time it opens, to start empty. */
export function DeleteIssueModal({
  visible,
  isDeleting,
  error,
  onCancel,
  onDelete,
}: DeleteIssueModalProps) {
  const [reason, setReason] = useState<IssueDeleteReason>();
  const [note, setNote] = useState("");
  const trimmedNote = note.trim();
  const needsNote = reason === "Other";
  const canDelete = !!reason && (!needsNote || trimmedNote.length > 0);
  const noteCode =
    error instanceof ApiError ? error.fieldErrors.note?.[0] : undefined;
  const noteError =
    noteCode && (NOTE_ERROR_MESSAGES[noteCode] ?? "Check the note.");

  return (
    <BaseModal
      visible={visible}
      title="Delete issue"
      onClose={onCancel}
      footer={
        <>
          <BaseButton
            title="Cancel"
            variant="secondary"
            onPress={onCancel}
            disabled={isDeleting}
            style={styles.action}
          />
          <BaseButton
            title="Delete"
            variant="danger"
            onPress={() =>
              reason &&
              onDelete({ reason, note: trimmedNote || undefined })
            }
            disabled={!canDelete}
            loading={isDeleting}
            style={styles.action}
          />
        </>
      }
    >
      <BaseView gap="lg">
        <BaseText color="textMuted">
          The issue will be removed from the issue list for everyone. Say why,
          so the deletion can be reviewed later.
        </BaseText>
        <BaseSelect<IssueDeleteReason>
          label="Reason"
          placeholder="Choose a reason"
          options={REASON_OPTIONS}
          value={reason}
          onChange={setReason}
          disabled={isDeleting}
        />
        <BaseTextField
          label={needsNote ? "Note" : "Note (optional)"}
          value={note}
          onChangeText={setNote}
          maxLength={NOTE_MAX_LENGTH}
          multiline
          editable={!isDeleting}
          error={noteError}
        />
        {error && !noteError && (
          <BaseText color="danger" accessibilityRole="alert">
            {error.message}
          </BaseText>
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
