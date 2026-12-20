import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet } from "react-native";

import { BaseButton, BaseScreen, BaseSpinner, BaseText, BaseView, SEPARATOR_WIDTH, useTheme } from "@amps-ui";

import { useIssueDetails } from "../service";
import { IssueEditForm } from "./issue-edit-form";

const BACK_ICON = { ios: "chevron.left", android: "arrow_back" } as const;

export function IssueEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { details, error, refresh } = useIssueDetails(id);

  return (
    <BaseScreen bottomBorder>
      <BaseView row gap="md" padding="lg" style={[styles.header, { borderColor: colors.separator }]}>
        <BaseButton title="Back" variant="secondary" icon={BACK_ICON} onPress={() => router.back()} />
        <BaseText variant="subtitle" accessibilityRole="header">
          Edit issue
        </BaseText>
      </BaseView>

      {details ? (
        <IssueEditForm details={details} onLeave={() => router.back()} onReload={refresh} />
      ) : (
        <BaseView padding="lg" gap="md" style={styles.centered}>
          {error ? (
            <>
              <BaseText color="textMuted" align="center" accessibilityRole="alert">
                {error.message}
              </BaseText>
              <BaseButton title="Try again" variant="secondary" onPress={refresh} />
            </>
          ) : (
            <BaseSpinner accessibilityLabel="Loading issue" />
          )}
        </BaseView>
      )}
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    borderBottomWidth: SEPARATOR_WIDTH,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
