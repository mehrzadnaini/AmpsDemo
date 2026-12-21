import { BaseBadge, type BaseBadgeSize, type BaseBadgeTone, type BaseBadgeVariant } from "@amps-ui";

import { ISSUE_SEVERITY_LABELS, type IssueSeverity } from "../service";

const SEVERITY_TONES: Record<IssueSeverity, BaseBadgeTone> = {
  Low: "neutral",
  Medium: "info",
  High: "warning",
  Critical: "danger",
};

export type SeverityBadgeProps = {
  severity: IssueSeverity;
  size?: BaseBadgeSize;
  variant?: Extract<BaseBadgeVariant, "soft" | "dot">;
};

export function SeverityBadge({ severity, size, variant }: SeverityBadgeProps) {
  return <BaseBadge size={size} variant={variant} label={ISSUE_SEVERITY_LABELS[severity]} tone={SEVERITY_TONES[severity]} />;
}
