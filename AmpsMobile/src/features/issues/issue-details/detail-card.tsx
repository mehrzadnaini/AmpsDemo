import { Children, type ReactNode } from "react";
import { StyleSheet } from "react-native";

import {
  BaseText,
  BaseView,
  RADIUS,
  SEPARATOR_WIDTH,
  useTheme,
} from "@amps-ui";

type DetailCardProps = { title: string; children: ReactNode };

/** A titled card that draws a separator line between its children. */
export function DetailCard({ title, children }: DetailCardProps) {
  const { colors } = useTheme();
  const items = Children.toArray(children);

  return (
    <BaseView gap="sm">
      <BaseText
        variant="caption"
        color="textMuted"
        accessibilityRole="header"
        style={styles.title}
      >
        {title}
      </BaseText>
      <BaseView
        background="surface"
        style={[styles.card, { borderColor: colors.separator }]}
      >
        {items.map((item, index) => (
          <BaseView
            key={index}
            padding="md"
            style={
              index > 0 && [styles.divider, { borderColor: colors.separator }]
            }
          >
            {item}
          </BaseView>
        ))}
      </BaseView>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  title: {
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  card: {
    borderRadius: RADIUS.md,
    borderWidth: SEPARATOR_WIDTH,
    overflow: "hidden",
  },
  divider: {
    borderTopWidth: SEPARATOR_WIDTH,
  },
});
