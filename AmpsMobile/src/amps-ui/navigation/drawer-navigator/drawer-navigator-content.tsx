import { DrawerContentScrollView, DrawerItemList, type DrawerContentComponentProps } from "expo-router/drawer";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SPACING, useTheme } from "../../theme";

export type DrawerNavigatorContentProps = DrawerContentComponentProps & {
  header?: ReactNode;
  footer?: ReactNode;
};

export function DrawerNavigatorContent({ header, footer, ...navigation }: DrawerNavigatorContentProps) {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <DrawerContentScrollView {...navigation}>
        {header}
        <DrawerItemList {...navigation} />
      </DrawerContentScrollView>
      {footer && <View style={{ paddingBottom: bottom + SPACING.lg }}>{footer}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
