import { BaseScreen, BaseText, BaseView } from "@amps-ui";

// TODO: replace with the issue form once it's built; it also needs a stations/devices endpoint to pick the device.
export function NewIssueScreen() {
  return (
    <BaseScreen bottomBorder>
      <BaseView padding="lg" gap="xs">
        <BaseText variant="title">New issue</BaseText>
        <BaseText color="textMuted">Logging an issue from the app comes next.</BaseText>
      </BaseView>
    </BaseScreen>
  );
}
