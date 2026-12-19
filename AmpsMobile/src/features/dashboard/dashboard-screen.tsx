import { StyleSheet } from "react-native";

import { BaseText, BaseView, RADIUS } from "@amps-ui";
import { useAuth } from "@features/auth";

export function DashboardScreen() {
  const { user } = useAuth();

  return (
    <BaseView background="background" padding="lg" gap="lg" style={styles.container}>
      <BaseView gap="xs">
        <BaseText variant="title">{`Hello, ${user?.name ?? "technician"}`}</BaseText>
        <BaseText color="textMuted">{user?.email}</BaseText>
      </BaseView>

      <BaseView background="surface" padding="lg" gap="xs" style={styles.card}>
        <BaseText variant="subtitle">Maintenance issues</BaseText>
        <BaseText color="textMuted">Issues you log at charging stations will appear here.</BaseText>
      </BaseView>

    </BaseView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    borderRadius: RADIUS.md,
  },
});
