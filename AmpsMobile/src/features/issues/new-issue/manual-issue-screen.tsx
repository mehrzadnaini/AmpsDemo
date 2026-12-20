import { useRouter } from "expo-router";
import { StyleSheet } from "react-native";

import { BaseButton, BaseScreen, BaseScrollView, BaseText, BaseView, SEPARATOR_WIDTH, useTheme } from "@amps-ui";
import { useIsOnline } from "@hooks";

import { type NewIssue, useCreateIssue } from "../service";
import { NewIssueForm } from "./new-issue-form";

const BACK_ICON = { ios: "chevron.left", android: "arrow_back" } as const;

export function ManualIssueScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const isOnline = useIsOnline();
  const createIssue = useCreateIssue();

  const create = async (issue: NewIssue) => {
    await createIssue.mutateAsync(issue);
    router.back();
    router.navigate("/");
  };

  return (
    <BaseScreen bottomBorder>
      <BaseView row gap="md" padding="lg" style={[styles.header, { borderColor: colors.separator }]}>
        <BaseButton title="Back" variant="secondary" icon={BACK_ICON} onPress={() => router.back()} />
        <BaseText variant="subtitle" accessibilityRole="header">
          Manual entry
        </BaseText>
      </BaseView>
      <BaseScrollView background="background" padding="lg" gap="lg">
        <NewIssueForm onSubmit={create} isOffline={!isOnline} />
      </BaseScrollView>
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    borderBottomWidth: SEPARATOR_WIDTH,
  },
});
