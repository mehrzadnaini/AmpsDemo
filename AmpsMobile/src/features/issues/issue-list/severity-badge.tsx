import { BaseBadge, type BaseBadgeTone } from "@amps-ui";

import { ISSUE_SEVERITY_LABELS, type IssueSeverity } from "../service";

const SEVERITY_TONES: Record<IssueSeverity, BaseBadgeTone> = {
  Low: "neutral",
  Medium: "info",
  High: "warning",
  Critical: "danger",
};

export type SeverityBadgeProps = {
  severity: IssueSeverity;
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return <BaseBadge label={ISSUE_SEVERITY_LABELS[severity]} tone={SEVERITY_TONES[severity]} />;
}
