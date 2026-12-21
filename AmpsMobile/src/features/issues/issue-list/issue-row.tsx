import { StyleSheet } from "react-native";

import { BaseIcon, BasePressable, BaseText, BaseView, RADIUS } from "@amps-ui";
import { formatDateTime } from "@utils";

import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_STATUS_LABELS,
  type Issue,
} from "../service";
import { SeverityBadge, StatusBadge } from "../issue-badges";

const CHEVRON = { ios: "chevron.right", android: "chevron_right" } as const;

export type IssueRowProps = {
  issue: Issue;
  onPress(): void;
};

export function IssueRow({ issue, onPress }: IssueRowProps) {
  const station = `${issue.station.code} · ${issue.station.name}`;
  const status = ISSUE_STATUS_LABELS[issue.status];
  const severity = ISSUE_SEVERITY_LABELS[issue.severity];
  const createdAt = formatDateTime(issue.createdAt);

  return (
    <BasePressable
      onPress={onPress}
      accessibilityLabel={`${issue.title}. ${station}. ${status}, ${severity} severity. Logged ${createdAt}.`}
      accessibilityHint="Opens the issue details"
    >
      <BaseView
        background="surface"
        padding="md"
        row
        gap="sm"
        style={styles.row}
      >
        <BaseView gap="xs" style={styles.content}>
          <BaseView row gap="sm" style={styles.heading}>
            <BaseText variant="body" style={styles.title} numberOfLines={2}>
              {issue.title}
            </BaseText>
            <SeverityBadge severity={issue.severity} />
          </BaseView>
          <BaseText variant="caption" color="textMuted">
            {ISSUE_CATEGORY_LABELS[issue.category]}
          </BaseText>
          <BaseText variant="caption" color="textMuted" numberOfLines={1}>
            {station}
          </BaseText>
          <BaseView row gap="sm" style={styles.meta}>
            <StatusBadge status={issue.status} />
            <BaseText variant="caption" color="textMuted" style={styles.date}>
              {createdAt}
            </BaseText>
          </BaseView>
        </BaseView>
        <BaseIcon name={CHEVRON} color="textMuted" />
      </BaseView>
    </BasePressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    borderRadius: RADIUS.md,
  },
  content: {
    flex: 1,
  },
  heading: {
    alignItems: "flex-start",
  },
  title: {
    flex: 1,
    fontWeight: "600",
  },
  meta: {
    flexWrap: "wrap",
  },
  date: {
    marginLeft: "auto",
  },
});
