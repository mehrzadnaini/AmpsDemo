import { type ReactNode, useState } from "react";
import { LayoutAnimation, StyleSheet } from "react-native";

import { MIN_TOUCH_SIZE, RADIUS, SEPARATOR_WIDTH, SPACING, useTheme } from "../../theme";
import { BaseIcon } from "../base-icon";
import { BasePressable } from "../base-pressable";
import { BaseText } from "../base-text";
import { BaseView } from "../base-view";

const OPEN_ICON = { ios: "chevron.up", android: "expand_less" } as const;
const CLOSED_ICON = { ios: "chevron.down", android: "expand_more" } as const;

export type BaseCollapsibleProps = {
  title: string;
  /** Shown next to the title, e.g. "5 events", so the user knows what's inside while it's closed. */
  summary?: string;
  initiallyOpen?: boolean;
  /** Draws a card around it, with a line between the header and the content. */
  bordered?: boolean;
  children: ReactNode;
};

export function BaseCollapsible({ title, summary, initiallyOpen = false, bordered = false, children }: BaseCollapsibleProps) {
  const [isOpen, setOpen] = useState(initiallyOpen);
  const { colors } = useTheme();
  const border = { borderColor: colors.separator };

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((open) => !open);
  };

  return (
    <BaseView
      gap={bordered ? "none" : "sm"}
      background={bordered ? "surface" : undefined}
      style={bordered && [styles.card, border]}
    >
      <BasePressable
        onPress={toggle}
        accessibilityLabel={summary ? `${title}, ${summary}` : title}
        accessibilityState={{ expanded: isOpen }}
        style={[styles.header, bordered && styles.borderedHeader]}
      >
        <BaseText variant="subtitle" style={styles.title}>
          {title}
        </BaseText>
        {summary && (
          <BaseText variant="caption" color="textMuted">
            {summary}
          </BaseText>
        )}
        <BaseIcon name={isOpen ? OPEN_ICON : CLOSED_ICON} color="textMuted" />
      </BasePressable>
      {isOpen && (bordered ? <BaseView style={[styles.borderedContent, border]}>{children}</BaseView> : children)}
    </BaseView>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
  },
  card: {
    borderRadius: RADIUS.md,
    borderWidth: SEPARATOR_WIDTH,
    overflow: "hidden",
  },
  borderedHeader: {
    paddingHorizontal: SPACING.md,
  },
  borderedContent: {
    borderTopWidth: SEPARATOR_WIDTH,
    paddingHorizontal: SPACING.md,
  },
});
