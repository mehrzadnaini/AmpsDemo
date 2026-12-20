import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet } from "react-native";

import { BaseButton, BaseScreen, BaseSpinner, BaseText, BaseView, SEPARATOR_WIDTH, useTheme } from "@amps-ui";
import { useAuth } from "@features/auth";

import { canEditIssue } from "../issue-permissions";
import { useIssueDetails } from "../service";
import { IssueEditForm } from "./issue-edit-form";

const BACK_ICON = { ios: "chevron.left", android: "arrow_back" } as const;

export function IssueEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { details, error, refresh } = useIssueDetails(id);
  const { user } = useAuth();
  // Edit is only offered to those allowed, but the route can still be opened directly.
  const isAllowed = !!details && !!user && canEditIssue(user, details);

  return (
    <BaseScreen bottomBorder>
      <BaseView row gap="md" padding="lg" style={[styles.header, { borderColor: colors.separator }]}>
        <BaseButton title="Back" variant="secondary" icon={BACK_ICON} onPress={() => router.back()} />
        <BaseText variant="subtitle" accessibilityRole="header">
          Edit issue
        </BaseText>
      </BaseView>

      {details && isAllowed ? (
        <IssueEditForm details={details} onLeave={() => router.back()} onReload={refresh} />
      ) : details ? (
        <BaseView padding="lg" style={styles.centered}>
          <BaseText color="textMuted" align="center" accessibilityRole="alert">
            Only an admin, the reporter or the assignee can edit this issue.
          </BaseText>
        </BaseView>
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
