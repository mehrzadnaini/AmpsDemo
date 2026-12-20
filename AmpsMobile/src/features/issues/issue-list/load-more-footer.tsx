import { BaseButton, BaseSpinner, BaseText, BaseView } from "@amps-ui";
import { ApiError } from "@utils";

type LoadMoreFooterProps = {
  isLoading: boolean;
  error: Error | null;
  onRetry(): void;
};

export function LoadMoreFooter({ isLoading, error, onRetry }: LoadMoreFooterProps) {
  if (isLoading) {
    return <BaseSpinner accessibilityLabel="Loading more issues" />;
  }
  if (!error) {
    return null;
  }

  const isConnectionLost = error instanceof ApiError && error.kind === "network";
  return (
    <BaseView gap="sm" padding="md">
      <BaseView gap="xs" accessible accessibilityRole="alert">
        <BaseText variant="subtitle" align="center">
          {isConnectionLost ? "Connection lost" : "Couldn't load more issues"}
        </BaseText>
        <BaseText color="textMuted" align="center">
          {error.message}
        </BaseText>
      </BaseView>
      <BaseButton title="Try again" variant="secondary" onPress={onRetry} />
    </BaseView>
  );
}
