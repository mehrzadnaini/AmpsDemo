import { StyleSheet } from "react-native";

import { BaseText, BaseView, SEPARATOR_WIDTH, SPACING, useTheme } from "@amps-ui";
import { formatDateTime } from "@utils";

import type { IssueHistoryEntry } from "../service";
import { describeHistoryEntry } from "./describe-history-entry";

export type IssueHistoryProps = {
  /** Oldest first, as the API sends it; shown newest first. */
  history: readonly IssueHistoryEntry[];
};

export function IssueHistory({ history }: IssueHistoryProps) {
  const { colors } = useTheme();

  if (history.length === 0) {
    return (
      <BaseText color="textMuted" style={styles.empty}>
        No history yet.
      </BaseText>
    );
  }

  return (
    <BaseView accessibilityRole="list">
      {[...history].reverse().map((entry, index) => {
        const { title, details, actor } = describeHistoryEntry(entry);
        const when = formatDateTime(entry.occurredAt);
        return (
          <BaseView
            key={entry.id}
            gap="xs"
            style={[styles.entry, index > 0 && { borderTopWidth: SEPARATOR_WIDTH, borderColor: colors.separator }]}
            accessible
            accessibilityLabel={[title, ...details, `${actor}, ${when}`].join(". ")}
          >
            <BaseText style={styles.title}>{title}</BaseText>
            {details.map((detail) => (
              <BaseText key={detail} variant="caption">
                {detail}
              </BaseText>
            ))}
            <BaseText variant="caption" color="textMuted">
              {`${actor} · ${when}`}
            </BaseText>
          </BaseView>
        );
      })}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  entry: {
    paddingVertical: SPACING.md,
  },
  title: {
    fontWeight: "600",
  },
  empty: {
    paddingVertical: SPACING.md,
  },
});
