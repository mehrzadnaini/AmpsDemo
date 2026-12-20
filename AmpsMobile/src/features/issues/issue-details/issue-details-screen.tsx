import { useLocalSearchParams, useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Alert, StyleSheet } from "react-native";

import {
  BaseButton,
  BaseCollapsible,
  BaseScreen,
  BaseScrollView,
  BaseSpinner,
  BaseText,
  BaseView,
  SEPARATOR_WIDTH,
  useTheme,
} from "@amps-ui";
import { useAuth } from "@features/auth";
import { CITY_LABELS, DEVICE_MODEL_LABELS } from "@features/stations";
import { ApiError, formatDateTime } from "@utils";

import { SeverityBadge, StatusBadge } from "../issue-badges";
import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SOURCE_LABELS,
  useDeleteIssue,
  useIssueDetails,
} from "../service";
import { canDeleteIssue } from "./can-delete-issue";
import { DetailCard } from "./detail-card";
import { DetailRow } from "./detail-row";
import { IssueHistory } from "./issue-history";

const BACK_ICON = { ios: "chevron.left", android: "arrow_back" } as const;
const EDIT_ICON = { ios: "pencil", android: "edit" } as const;
const DELETE_ICON = { ios: "trash", android: "delete" } as const;

const eventCount = (count: number) =>
  count === 1 ? "1 event" : `${count} events`;

export function IssueDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { issue, details, isLoading, error, refresh } = useIssueDetails(id);
  const isNotFound = error instanceof ApiError && error.kind === "notFound";
  const { user } = useAuth();
  const deleteIssue = useDeleteIssue(id);
  const canDelete = !!details && !!user && canDeleteIssue(user, details);

  const confirmDelete = () =>
    Alert.alert(
      "Delete this issue?",
      "It will be removed from the issue list for everyone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            deleteIssue.mutate(undefined, {
              onSuccess: () => router.back(),
              onError: (deleteError) =>
                Alert.alert("Couldn't delete the issue", deleteError.message),
            }),
        },
      ],
    );

  const detailsState = (content: ReactNode) =>
    details ? (
      content
    ) : error ? (
      <BaseView gap="sm">
        <BaseText color="textMuted" accessibilityRole="alert">
          {error.message}
        </BaseText>
        <BaseButton title="Try again" variant="secondary" onPress={refresh} />
      </BaseView>
    ) : (
      <BaseSpinner accessibilityLabel="Loading issue details" />
    );

  return (
    <BaseScreen bottomBorder>
      <BaseView
        row
        gap="md"
        padding="lg"
        style={[styles.header, { borderColor: colors.separator }]}
      >
        <BaseButton
          title="Back"
          variant="secondary"
          icon={BACK_ICON}
          onPress={() => router.back()}
        />

        {issue && !isNotFound && (
          <BaseView gap="xs" style={styles.headerTitle}>
            <BaseText
              variant="subtitle"
              accessibilityRole="header"
              numberOfLines={2}
            >
              {issue.title}
            </BaseText>
            <BaseView row gap="sm">
              <StatusBadge status={issue.status} />
              <SeverityBadge severity={issue.severity} />
            </BaseView>
          </BaseView>
        )}
      </BaseView>

      {isNotFound ? (
        <BaseView padding="lg" style={styles.centered}>
          <BaseText color="textMuted" align="center" accessibilityRole="alert">
            {"This issue was deleted or doesn't exist."}
          </BaseText>
        </BaseView>
      ) : !issue ? (
        <BaseView padding="lg" gap="md" style={styles.centered}>
          {isLoading ? (
            <BaseSpinner accessibilityLabel="Loading issue" />
          ) : (
            <>
              <BaseText
                color="textMuted"
                align="center"
                accessibilityRole="alert"
              >
                {error?.message}
              </BaseText>
              <BaseButton
                title="Try again"
                variant="secondary"
                onPress={refresh}
              />
            </>
          )}
        </BaseView>
      ) : (
        <BaseScrollView background="background" padding="lg" gap="xl">
          <DetailCard title="Location">
            <DetailRow
              label="Station"
              value={`${issue.station.code} · ${issue.station.name}, ${CITY_LABELS[issue.station.city]}`}
            />
            <DetailRow
              label="Device"
              value={`${issue.device.serialNumber} · ${DEVICE_MODEL_LABELS[issue.device.model]}`}
            />
          </DetailCard>

          <DetailCard title="Details">
            <DetailRow
              label="Category"
              value={ISSUE_CATEGORY_LABELS[issue.category]}
            />
            <DetailRow
              label="Source"
              value={ISSUE_SOURCE_LABELS[issue.source]}
            />
            <DetailRow
              label="Assigned to"
              value={issue.assignedTo?.name ?? "Not assigned"}
            />
            {details && (
              <DetailRow
                label="Reported by"
                value={details.reportedBy?.name ?? "Monitoring"}
              />
            )}
          </DetailCard>

          <DetailCard title="Timeline">
            <DetailRow label="Logged" value={formatDateTime(issue.createdAt)} />
            <DetailRow
              label="Last updated"
              value={formatDateTime(issue.updatedAt)}
            />
            {issue.resolvedAt && (
              <DetailRow
                label="Resolved"
                value={formatDateTime(issue.resolvedAt)}
              />
            )}
          </DetailCard>

          <DetailCard title="Description">
            {detailsState(
              <BaseText color={details?.description ? "text" : "textMuted"}>
                {details?.description ?? "No description."}
              </BaseText>,
            )}
          </DetailCard>

          {details?.resolutionNote && (
            <DetailCard title="Resolution">
              <BaseText>{details.resolutionNote}</BaseText>
            </DetailCard>
          )}

          <BaseCollapsible
            title="History"
            bordered
            summary={details && eventCount(details.history.length)}
          >
            {detailsState(
              details && <IssueHistory history={details.history} />,
            )}
          </BaseCollapsible>
        </BaseScrollView>
      )}

      {details && (
        <BaseView
          row
          gap="md"
          padding="lg"
          background="background"
          style={[styles.actions, { borderColor: colors.separator }]}
        >
          {canDelete && (
            <BaseButton
              title="Delete"
              variant="danger"
              icon={DELETE_ICON}
              loading={deleteIssue.isPending}
              onPress={confirmDelete}
              style={styles.action}
            />
          )}
          <BaseButton
            title="Edit"
            variant="secondary"
            icon={EDIT_ICON}
            onPress={() =>
              router.push({ pathname: "/issues/[id]/edit", params: { id } })
            }
            style={styles.action}
          />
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
  headerTitle: {
    flex: 1,
  },
  actions: {
    borderTopWidth: SEPARATOR_WIDTH,
  },
  action: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
