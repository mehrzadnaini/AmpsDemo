import { BaseBadge, type BaseBadgeSize, type BaseBadgeTone } from "@amps-ui";

import { ISSUE_STATUS_LABELS, type IssueStatus } from "../service";

const STATUS_TONES: Record<IssueStatus, BaseBadgeTone> = {
  Open: "info",
  InProgress: "warning",
  Resolved: "success",
  Canceled: "neutral",
};

export type StatusBadgeProps = {
  status: IssueStatus;
  size?: BaseBadgeSize;
};

/** Outlined, so it reads as secondary to the filled severity badge in the same row. */
export function StatusBadge({ status, size }: StatusBadgeProps) {
  return <BaseBadge size={size} label={ISSUE_STATUS_LABELS[status]} tone={STATUS_TONES[status]} variant="outline" />;
}
