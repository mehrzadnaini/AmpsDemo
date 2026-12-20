import type { ReactNode } from "react";
import { Modal, Platform, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SPACING, useTheme } from "../../theme";
import { BaseButton } from "../base-button";
import { BaseScrollView } from "../base-scroll-view";
import { BaseText } from "../base-text";
import { BaseView } from "../base-view";

export type BaseModalProps = {
  visible: boolean;
  title: string;
  /** Called by the close button, and by Android's back button or an iOS swipe down. */
  onClose(): void;
  children: ReactNode;
  /** Pinned below the scrolling content, e.g. Reset and Apply. */
  footer?: ReactNode;
};

export function BaseModal({ visible, title, onClose, children, footer }: BaseModalProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // iOS's page sheet sits below the status bar by itself; Android's modal covers the whole screen.
  const topInset = Platform.OS === "android" ? insets.top : 0;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      {/* A Modal renders outside the app's root view, so gestures inside it need their own root. */}
      <GestureHandlerRootView style={[styles.root, { backgroundColor: colors.background }]}>
        <BaseView row padding="lg" style={[styles.header, { paddingTop: SPACING.lg + topInset, borderColor: colors.border }]}>
          <BaseText variant="subtitle" accessibilityRole="header" style={styles.title}>
            {title}
          </BaseText>
          <BaseButton title="Close" variant="secondary" onPress={onClose} />
        </BaseView>
        <BaseScrollView padding="lg" gap="xl" style={styles.root}>
          {children}
        </BaseScrollView>
        {footer && (
          <BaseView
            row
            gap="md"
            padding="lg"
            style={[styles.footer, { paddingBottom: SPACING.lg + insets.bottom, borderColor: colors.border }]}
          >
            {footer}
          </BaseView>
        )}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    flex: 1,
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
