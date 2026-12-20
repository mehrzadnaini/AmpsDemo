import { StyleSheet, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-screens/experimental";

import { SEPARATOR_WIDTH, useTheme } from "../../theme";
import type { BaseViewBackground } from "../base-view";

export type BaseScreenProps = ViewProps & {
  background?: Exclude<BaseViewBackground, "transparent">;
  /** A separator line along the bottom of the content, e.g. to set it apart from a tab bar below. */
  bottomBorder?: boolean;
};

/**
 * The root of every screen: the app has no headers, so this keeps content clear of the status bar,
 * and of the tab bar, which the native safe area includes (React Native's inset hooks don't).
 */
export function BaseScreen({ background = "background", bottomBorder = false, style, children, ...rest }: BaseScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={{ top: true, bottom: true }}
      style={[styles.screen, { backgroundColor: colors[background] }, style]}
      {...rest}
    >
      {/* Inside the safe area, so the border sits on the tab bar's top edge rather than under the bar. */}
      <View
        testID="base-screen-content"
        style={[styles.screen, bottomBorder && { borderBottomWidth: SEPARATOR_WIDTH, borderColor: colors.separator }]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
