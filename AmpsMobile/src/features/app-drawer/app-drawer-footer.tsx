import { StyleSheet } from "react-native";

import { BaseButton, BaseText, BaseView } from "@amps-ui";
import { APP_VERSION } from "@config";
import { DarkModeSwitch } from "@features/appearance";
import { useAuth } from "@features/auth";

export function AppDrawerFooter() {
  const { signOut } = useAuth();

  return (
    <BaseView padding="lg" gap="md">
      <DarkModeSwitch />
      <BaseButton title="Sign out" variant="secondary" onPress={() => signOut()} />
      <BaseText variant="caption" color="textMuted" style={styles.version}>
        {`Version ${APP_VERSION}`}
      </BaseText>
    </BaseView>
  );
}

const styles = StyleSheet.create({
  version: {
    textAlign: "center",
  },
});
