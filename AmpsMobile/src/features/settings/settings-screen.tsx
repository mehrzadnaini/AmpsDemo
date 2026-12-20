import { StyleSheet } from "react-native";

import { BaseButton, BaseScreen, BaseText, BaseView, RADIUS } from "@amps-ui";
import { APP_VERSION } from "@config";
import { DarkModeSwitch } from "@features/appearance";
import { useAuth } from "@features/auth";

export function SettingsScreen() {
  const { user, signOut } = useAuth();

  return (
    <BaseScreen bottomBorder>
      <BaseView padding="lg" gap="lg">
        <BaseText variant="title">Settings</BaseText>
        <BaseView background="surface" padding="lg" gap="xs" style={styles.card}>
          <BaseText variant="subtitle">{user?.name}</BaseText>
          <BaseText variant="caption" color="textMuted">
            {user?.email}
          </BaseText>
        </BaseView>
        <DarkModeSwitch />
        <BaseButton title="Sign out" variant="secondary" onPress={() => signOut()} />
        <BaseText variant="caption" color="textMuted" style={styles.version}>
          {`Version ${APP_VERSION}`}
        </BaseText>
      </BaseView>
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.md,
  },
  version: {
    textAlign: "center",
  },
});
