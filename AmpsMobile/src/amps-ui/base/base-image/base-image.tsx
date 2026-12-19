import { Image, type ImageProps } from "expo-image";

import { type ColorName, useTheme } from "../../theme";

export type BaseImageProps = Omit<ImageProps, "tintColor" | "alt" | "accessibilityLabel" | "accessible"> & {
  /** Omit only for decorative images; they're then hidden from screen readers. */
  alt?: string;
  /** Recolors every non-transparent pixel, e.g. a monochrome logo that follows dark mode. */
  tint?: ColorName;
};

export function BaseImage({ alt, tint, contentFit = "cover", ...rest }: BaseImageProps) {
  const { colors } = useTheme();
  const isDecorative = alt === undefined;

  return (
    <Image
      contentFit={contentFit}
      tintColor={tint ? colors[tint] : null}
      accessible={!isDecorative}
      accessibilityRole={isDecorative ? undefined : "image"}
      accessibilityLabel={alt}
      accessibilityElementsHidden={isDecorative}
      importantForAccessibility={isDecorative ? "no-hide-descendants" : "auto"}
      {...rest}
    />
  );
}
