import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { BasePressable, BaseText, BaseView, SEPARATOR_WIDTH, SPACING, useTheme } from "@amps-ui";
import { formatDateTime, formatShortDate } from "@utils";

import { ISSUE_CATEGORY_LABELS, ISSUE_SEVERITY_LABELS, ISSUE_STATUS_LABELS, type Issue } from "../service";
import { SeverityBadge, StatusBadge } from "../issue-badges";

type StackedHeadingProps = {
  top: string;
  bottom: string;
  style: StyleProp<ViewStyle>;
};

function StackedHeading({ top, bottom, style }: StackedHeadingProps) {
  return (
    <BaseView style={style}>
      <BaseText variant="caption" color="textMuted" style={styles.headerText}>{top}</BaseText>
      <BaseText variant="caption" color="textMuted" style={styles.headerText}>{bottom}</BaseText>
    </BaseView>
  );
}

export function IssueTableHeader() {
  const { colors } = useTheme();

  return (
    <BaseView
      row
      gap="sm"
      background="surface"
      accessible
      accessibilityRole="header"
      style={[styles.row, styles.header, { borderColor: colors.separator }]}
    >
      <BaseText variant="caption" color="textMuted" style={[styles.title, styles.headerText]}>Title</BaseText>
      <StackedHeading top="Station" bottom="Category" style={styles.place} />
      <StackedHeading top="Status" bottom="Severity" style={styles.badges} />
      <StackedHeading top="Created" bottom="Updated" style={styles.dates} />
    </BaseView>
  );
}

export type IssueTableRowProps = {
  issue: Issue;
  onPress(): void;
};

export function IssueTableRow({ issue, onPress }: IssueTableRowProps) {
  const { colors } = useTheme();
  const station = `${issue.station.code} · ${issue.station.name}`;
  const status = ISSUE_STATUS_LABELS[issue.status];
  const severity = ISSUE_SEVERITY_LABELS[issue.severity];

  return (
    <BasePressable
      onPress={onPress}
      accessibilityLabel={`${issue.title}. ${station}. ${status}, ${severity} severity. Logged ${formatDateTime(issue.createdAt)}.`}
      accessibilityHint="Opens the issue details"
    >
      <BaseView row gap="sm" style={[styles.row, { borderColor: colors.separator }]}>
        <BaseText variant="caption" numberOfLines={3} style={[styles.title, styles.titleText]}>
          {issue.title}
        </BaseText>
        <BaseView gap="xs" style={styles.place}>
          <BaseText variant="caption" numberOfLines={1}>
            {issue.station.code}
          </BaseText>
          <BaseText variant="caption" color="textMuted" numberOfLines={1}>
            {ISSUE_CATEGORY_LABELS[issue.category]}
          </BaseText>
        </BaseView>
        <BaseView gap="xs" style={styles.badges}>
          <StatusBadge status={issue.status} size="sm" />
          <SeverityBadge severity={issue.severity} size="sm" variant="dot" />
        </BaseView>
        <BaseView gap="xs" style={styles.dates}>
          <BaseText variant="caption" color="textMuted" numberOfLines={1} style={styles.dateText}>
            {formatShortDate(issue.createdAt)}
          </BaseText>
          <BaseText variant="caption" color="textMuted" numberOfLines={1} style={styles.dateText}>
            {formatShortDate(issue.updatedAt)}
          </BaseText>
        </BaseView>
      </BaseView>
    </BasePressable>
  );
}

// Flex ratios, shared by the header and every row so the columns line up at any screen width.
const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: SEPARATOR_WIDTH,
  },
  header: {
    paddingVertical: SPACING.xs,
  },
  headerText: {
    fontWeight: "600",
  },
  title: { flex: 3 },
  titleText: { fontWeight: "600" },
  place: { flex: 2.5 },
  badges: { flex: 2.5, alignItems: "flex-start" },
  dates: { flex: 2, alignItems: "flex-end" },
  dateText: { textAlign: "right" },
});
