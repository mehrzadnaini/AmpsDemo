import { BaseText, BaseView } from "@amps-ui";
import { useAuth } from "@features/auth";

export function AppDrawerHeader() {
  const { user } = useAuth();

  return (
    <BaseView padding="lg" gap="xs">
      <BaseText variant="subtitle">{user?.name}</BaseText>
      <BaseText variant="caption" color="textMuted">
        {user?.email}
      </BaseText>
    </BaseView>
  );
}
