import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_SOURCE_LABELS,
  ISSUE_STATUS_LABELS,
  type IssueFieldChange,
  type IssueHistoryEntry,
} from "../service";

export type HistoryEntryText = {
  title: string;
  details: string[];
  actor: string;
};

const FIELD_LABELS: Record<string, string> = {
  Title: "Title",
  Description: "Description",
  Category: "Category",
  Severity: "Severity",
  Source: "Source",
  Status: "Status",
  AssignedToId: "Assignee",
  ResolutionNote: "Resolution note",
};

const VALUE_LABELS: Record<string, Record<string, string>> = {
  Category: ISSUE_CATEGORY_LABELS,
  Severity: ISSUE_SEVERITY_LABELS,
  Source: ISSUE_SOURCE_LABELS,
  Status: ISSUE_STATUS_LABELS,
};

const EMPTY_VALUE = "none";

function describeValue(field: string, value: string | null): string {
  if (value === null || value === "") return EMPTY_VALUE;
  return VALUE_LABELS[field]?.[value] ?? value;
}

function describeChange({ field, oldValue, newValue }: IssueFieldChange): string {
  return `${FIELD_LABELS[field] ?? field}: ${describeValue(field, oldValue)} → ${describeValue(field, newValue)}`;
}

function describeTitle(entry: IssueHistoryEntry): string {
  switch (entry.type) {
    case "Created":
      return "Logged";
    case "StatusChanged":
      return entry.fromStatus && entry.toStatus
        ? `Status changed: ${ISSUE_STATUS_LABELS[entry.fromStatus]} → ${ISSUE_STATUS_LABELS[entry.toStatus]}`
        : "Status changed";
    case "Assigned":
      // The change only carries the assignee's id, not a name.
      return entry.changes.some((change) => change.field === "AssignedToId" && change.newValue === null) ? "Unassigned" : "Assigned";
    case "Updated":
      return "Edited";
    case "Commented":
      return "Note added";
    case "Deleted":
      return "Deleted";
  }
}

/** One history event as text for the timeline: what happened, its details and who did it. */
export function describeHistoryEntry(entry: IssueHistoryEntry): HistoryEntryText {
  const changes = entry.type === "Updated" ? entry.changes.map(describeChange) : [];
  return {
    title: describeTitle(entry),
    details: entry.note ? [...changes, entry.note] : changes,
    actor: entry.changedBy?.name ?? "Monitoring",
  };
}
