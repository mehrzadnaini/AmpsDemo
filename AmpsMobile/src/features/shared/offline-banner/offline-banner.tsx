import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BaseText, BaseView, SPACING, useTheme } from "@amps-ui";
import { useIsOnline } from "@hooks";

export const OFFLINE_MESSAGE = "You're offline. Changes will be sent when you're back online.";

export function OfflineBanner() {
  const isOnline = useIsOnline();
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();

  if (isOnline) return null;

  return (
    <BaseView
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: colors.danger, paddingBottom: bottom + SPACING.sm }]}
    >
      <BaseText variant="caption" color="onDanger" style={styles.message}>
        {OFFLINE_MESSAGE}
      </BaseText>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  message: {
    textAlign: "center",
  },
});
