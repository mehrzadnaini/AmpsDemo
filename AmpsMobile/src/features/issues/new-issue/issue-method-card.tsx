import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

import {
  BaseIcon,
  type BaseIconProps,
  BaseText,
  BaseView,
  RADIUS,
} from "@amps-ui";

const ICON_SIZE = 28;
const UNDER_CONSTRUCTION_ICON = {
  ios: "hammer",
  android: "construction",
} as const;

export type IssueMethodCardProps = {
  icon: BaseIconProps["name"];
  title: string;
  description: string;
  /** Shown instead of an action while this way of logging an issue isn't built yet. */
  isUnderConstruction?: boolean;
  children?: ReactNode;
};

export function IssueMethodCard({
  icon,
  title,
  description,
  isUnderConstruction = false,
  children,
}: IssueMethodCardProps) {
  return (
    <BaseView
      background="surface"
      padding="lg"
      gap="md"
      style={styles.card}
      accessible={isUnderConstruction}
      accessibilityLabel={
        isUnderConstruction
          ? `${title}, under construction. ${description}`
          : undefined
      }
    >
      <BaseView row gap="md" style={styles.heading}>
        <BaseIcon
          name={icon}
          size={ICON_SIZE}
          color={isUnderConstruction ? "textMuted" : "text"}
        />
        <BaseView gap="xs" style={styles.text}>
          <BaseText
            variant="subtitle"
            color={isUnderConstruction ? "textMuted" : "text"}
          >
            {title}
          </BaseText>
          <BaseText color="textMuted">{description}</BaseText>
        </BaseView>
      </BaseView>
      {isUnderConstruction ? (
        <BaseView row gap="sm" style={styles.heading}>
          <BaseIcon name={UNDER_CONSTRUCTION_ICON} color="danger" />
          <BaseText variant="caption" color="danger">
            Under construction
          </BaseText>
        </BaseView>
      ) : (
        children
      )}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
  },
  heading: {
    alignItems: "center",
  },
  text: {
    flex: 1,
  },
});
