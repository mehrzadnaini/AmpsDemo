import { StyleSheet } from "react-native";

import { type ColorName, RADIUS, SPACING, useTheme } from "../../theme";
import { BaseText } from "../base-text";
import { BaseView, type BaseViewProps } from "../base-view";

export type BaseBadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

/** "soft" fills the badge; "outline" draws only its border, for a second badge that mustn't compete with the first. */
export type BaseBadgeVariant = "soft" | "outline";

export type BaseBadgeProps = Omit<BaseViewProps, "children"> & {
  /** Always shown as text, so the meaning never depends on colour alone. */
  label: string;
  tone?: BaseBadgeTone;
  variant?: BaseBadgeVariant;
};

/** `outline` colours the border and text of an outline badge. */
const TONE_COLORS: Record<BaseBadgeTone, { background: ColorName; text: ColorName; outline: ColorName }> = {
  neutral: { background: "border", text: "text", outline: "textMuted" },
  info: { background: "infoSoft", text: "onInfoSoft", outline: "onInfoSoft" },
  success: { background: "successSoft", text: "onSuccessSoft", outline: "onSuccessSoft" },
  warning: { background: "warningSoft", text: "onWarningSoft", outline: "onWarningSoft" },
  danger: { background: "dangerSoft", text: "onDangerSoft", outline: "onDangerSoft" },
};

export function BaseBadge({ label, tone = "neutral", variant = "soft", style, ...rest }: BaseBadgeProps) {
  const { colors } = useTheme();
  const palette = TONE_COLORS[tone];
  const isOutline = variant === "outline";
  const toneStyle = isOutline
    ? { borderWidth: 1, borderColor: colors[palette.outline] }
    : { backgroundColor: colors[palette.background] };

  return (
    <BaseView style={[styles.badge, toneStyle, style]} {...rest}>
      <BaseText variant="caption" color={isOutline ? palette.outline : palette.text} style={styles.label}>
        {label}
      </BaseText>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  label: {
    fontWeight: "600",
  },
});
