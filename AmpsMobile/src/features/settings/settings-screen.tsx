import { StyleSheet } from "react-native";

import { BaseButton, BaseScreen, BaseText, BaseView, RADIUS } from "@amps-ui";
import { APP_VERSION } from "@config";
import { DarkModeSwitch } from "@features/appearance";
import { useAuth } from "@features/auth";

export function SettingsScreen() {
  const { user, signOut } = useAuth();

  return (
    <BaseScreen bottomBorder style={{ flex: 1 }}>
      <BaseView padding="lg" gap="lg" style={styles.content}>
        <BaseText variant="title">Settings</BaseText>
        <BaseView
          background="surface"
          padding="lg"
          gap="xs"
          style={styles.card}
        >
          <BaseText variant="subtitle">{user?.name}</BaseText>
          <BaseText variant="caption" color="textMuted">
            {user?.email}
          </BaseText>
        </BaseView>
        <BaseView gap="xl" style={styles.footer}>
          <DarkModeSwitch />
          <BaseButton
            title="Sign out"
            variant="secondary"
            onPress={() => signOut()}
          />
          <BaseText variant="caption" color="textMuted" align="center">
            {`Version ${APP_VERSION}`}
          </BaseText>
        </BaseView>
      </BaseView>
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  footer: {
    marginTop: "auto",
  },
  card: {
    borderRadius: RADIUS.md,
  },
});
