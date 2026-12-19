import { Text, type TextProps } from "react-native";

import { type ColorName, TYPOGRAPHY, type TypographyVariant, useTheme } from "../../theme";

export type BaseTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorName;
};

export function BaseText({
  variant = "body",
  color = "text",
  style,
  accessibilityRole,
  ...rest
}: BaseTextProps) {
  const { colors } = useTheme();

  return (
    <Text
      accessibilityRole={
        accessibilityRole ?? (variant === "title" ? "header" : undefined)
      }
      style={[TYPOGRAPHY[variant], { color: colors[color] }, style]}
      {...rest}
    />
  );
}
