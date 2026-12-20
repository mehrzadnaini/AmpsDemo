import { Text, type TextProps, type TextStyle } from "react-native";

import { type ColorName, FONT_SIZE, type FontSizeToken, TYPOGRAPHY, type TypographyVariant, useTheme } from "../../theme";

export type BaseTextAlign = NonNullable<TextStyle["textAlign"]>;

export type BaseTextProps = TextProps & {
  variant?: TypographyVariant;
  color?: ColorName;
  align?: BaseTextAlign;
  size?: FontSizeToken;
};

export function BaseText({
  variant = "body",
  color = "text",
  align,
  size,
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
      style={[
        TYPOGRAPHY[variant],
        size && FONT_SIZE[size],
        { color: colors[color] },
        align && { textAlign: align },
        style,
      ]}
      {...rest}
    />
  );
}
