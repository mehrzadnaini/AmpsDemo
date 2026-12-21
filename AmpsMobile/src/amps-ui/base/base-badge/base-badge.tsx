import { StyleSheet } from "react-native";

import { type ColorName, RADIUS, SPACING, useTheme } from "../../theme";
import { BaseText } from "../base-text";
import { BaseView, type BaseViewProps } from "../base-view";

export type BaseBadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

/**
 * "soft" fills the badge; "outline" draws only its border, for a second badge that mustn't compete with the first;
 * "dot" is a coloured dot beside plain text, lighter still, for a value shown right next to another badge.
 */
export type BaseBadgeVariant = "soft" | "outline" | "dot";

/** "sm" is for dense layouts such as table rows. */
export type BaseBadgeSize = "md" | "sm";

export type BaseBadgeProps = Omit<BaseViewProps, "children"> & {
  /** Always shown as text, so the meaning never depends on colour alone. */
  label: string;
  tone?: BaseBadgeTone;
  variant?: BaseBadgeVariant;
  size?: BaseBadgeSize;
};

/** `outline` colours the border and text of an outline badge, and the dot of a dot badge. */
const TONE_COLORS: Record<BaseBadgeTone, { background: ColorName; text: ColorName; outline: ColorName }> = {
  neutral: { background: "border", text: "text", outline: "textMuted" },
  info: { background: "infoSoft", text: "onInfoSoft", outline: "onInfoSoft" },
  success: { background: "successSoft", text: "onSuccessSoft", outline: "onSuccessSoft" },
  warning: { background: "warningSoft", text: "onWarningSoft", outline: "onWarningSoft" },
  danger: { background: "dangerSoft", text: "onDangerSoft", outline: "onDangerSoft" },
};

export function BaseBadge({ label, tone = "neutral", variant = "soft", size = "md", style, ...rest }: BaseBadgeProps) {
  const { colors } = useTheme();
  const palette = TONE_COLORS[tone];
  const isOutline = variant === "outline";
  const isDot = variant === "dot";
  const toneStyle = isDot
    ? undefined
    : isOutline
      ? { borderWidth: 1, borderColor: colors[palette.outline] }
      : { backgroundColor: colors[palette.background] };
  const labelColor: ColorName = isDot ? "text" : isOutline ? palette.outline : palette.text;

  return (
    <BaseView
      row={isDot}
      gap={isDot ? "xs" : undefined}
      style={[styles.badge, size === "sm" && styles.badgeSmall, isDot && styles.dotBadge, toneStyle, style]}
      {...rest}
    >
      {isDot && <BaseView style={[styles.dot, { backgroundColor: colors[palette.outline] }]} />}
      <BaseText
        variant="caption"
        color={labelColor}
        style={[styles.label, size === "sm" && styles.labelSmall]}
      >
        {label}
      </BaseText>
    </BaseView>
  );
}

const DOT_SIZE = 8;

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  badgeSmall: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 1,
  },
  dotBadge: {
    alignItems: "center",
    paddingHorizontal: 0,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
  label: {
    fontWeight: "600",
  },
  labelSmall: {
    fontSize: 11,
    lineHeight: 14,
  },
});
