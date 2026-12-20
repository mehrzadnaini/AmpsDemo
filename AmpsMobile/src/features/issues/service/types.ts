export type IssueCategory =
  | "Connector"
  | "Cable"
  | "Electrical"
  | "Connectivity"
  | "Authorization"
  | "Firmware"
  | "PhysicalDamage"
  | "Other";
export type IssueSource = "Inspection" | "CustomerComplaint" | "AutoDetected" | "PeriodicTest" | "AnnualTest";
export type IssueStatus = "Open" | "InProgress" | "Resolved" | "Canceled";
export type IssueSeverity = "Low" | "Medium" | "High" | "Critical";
export type IssueListScope = "Assigned" | "Reported";
export type IssueDeleteReason = "InvalidDevice" | "Duplicate" | "WrongRecord" | "FalseAlarm" | "TestEntry" | "Other";
export type City = "Stockholm" | "Gothenburg" | "Malmo" | "Oslo" | "Copenhagen";

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  Open: "Open",
  InProgress: "In progress",
  Resolved: "Resolved",
  Canceled: "Canceled",
};

export const ISSUE_SEVERITY_LABELS: Record<IssueSeverity, string> = {
  Low: "Low",
  Medium: "Medium",
  High: "High",
  Critical: "Critical",
};

export const ISSUE_SOURCE_LABELS: Record<IssueSource, string> = {
  Inspection: "Inspection",
  CustomerComplaint: "Customer complaint",
  AutoDetected: "Auto-detected",
  PeriodicTest: "Periodic test",
  AnnualTest: "Annual test",
};

export const ISSUE_LIST_SCOPE_LABELS: Record<IssueListScope, string> = {
  Assigned: "Assigned to me",
  Reported: "Reported by me",
};

export const ISSUE_DELETE_REASON_LABELS: Record<IssueDeleteReason, string> = {
  InvalidDevice: "Wrong or invalid device",
  Duplicate: "Duplicate of another issue",
  WrongRecord: "Wrong record",
  FalseAlarm: "False alarm, no fault",
  TestEntry: "Test entry",
  Other: "Other",
};

export const ISSUE_CATEGORY_LABELS: Record<IssueCategory, string> = {
  Connector: "Connector",
  Cable: "Cable",
  Electrical: "Electrical",
  Connectivity: "Connectivity",
  Authorization: "Authorization",
  Firmware: "Firmware",
  PhysicalDamage: "Physical damage",
  Other: "Other",
};
export type DeviceModel = "Luna" | "Dawn" | "DawnProfessional" | "Aura2";

export type Issue = {
  id: string;
  title: string;
  category: IssueCategory;
  source: IssueSource;
  status: IssueStatus;
  severity: IssueSeverity;
  station: { id: number; code: string; name: string; city: City };
  device: { id: number; serialNumber: string; model: DeviceModel };
  assignedTo: { id: number; name: string } | null;
  /** ISO 8601 UTC. */
  createdAt: string;
  /** ISO 8601 UTC. */
  updatedAt: string;
  /** ISO 8601 UTC; set only while the status is Resolved. */
  resolvedAt: string | null;
  /** Sent back on update; a stale one gives a conflict error. */
  version: number;
};

export type IssueHistoryType = "Created" | "Updated" | "StatusChanged" | "Assigned" | "Commented" | "Deleted";

export type IssueFieldChange = {
  /** The API's C# field name, e.g. "Severity" or "AssignedToId". */
  field: string;
  /** As text: an enum name, a user id or free text depending on the field. */
  oldValue: string | null;
  newValue: string | null;
};

export type IssueHistoryEntry = {
  id: number;
  type: IssueHistoryType;
  fromStatus: IssueStatus | null;
  toStatus: IssueStatus | null;
  changes: IssueFieldChange[];
  note: string | null;
  /** Null when monitoring recorded the event. */
  changedBy: { id: number; name: string } | null;
  /** ISO 8601 UTC. */
  occurredAt: string;
};

export type IssueDetails = {
  issue: Issue;
  description: string | null;
  /** Null when monitoring raised the issue itself. */
  reportedBy: { id: number; name: string } | null;
  resolutionNote: string | null;
  /** Oldest first. */
  history: IssueHistoryEntry[];
};

export type IssueFilters = {
  category?: IssueCategory;
  severity?: IssueSeverity;
  source?: IssueSource;
  status?: IssueStatus;
  city?: City;
  stationId?: number;
  deviceId?: number;
  /** Relative to the signed-in user; the API reads who that is from the token. */
  scope?: IssueListScope;
  search?: string;
};

export type IssuePage = {
  issues: Issue[];
  /** Send back to continue in the same direction; null when there's nothing to continue from. */
  nextCursor: string | null;
  hasMore: boolean;
};

export type IssueListRequest = {
  filters: IssueFilters;
  cursor?: string;
  /** "older" (default) scrolls down from the cursor; "newer" fetches issues created after it. */
  direction?: "older" | "newer";
  limit?: number;
};

export type NewIssue = {
  title: string;
  description?: string;
  category: IssueCategory;
  source: IssueSource;
  severity: IssueSeverity;
  deviceId: number;
};

export type IssueUpdate = {
  title: string;
  description?: string;
  category: IssueCategory;
  severity: IssueSeverity;
  status: IssueStatus;
  assignedToId: number | null;
  resolutionNote?: string;
  /** The version the edit started from; the API rejects the save with a conflict if the issue changed since. */
  version: number;
};

export type IssueDeletion = {
  reason: IssueDeleteReason;
  /** Required by the API when the reason is "Other". */
  note?: string;
};

export type IssuesApi = {
  list(request: IssueListRequest): Promise<IssuePage>;
  get(id: string): Promise<IssueDetails>;
  update(id: string, update: IssueUpdate): Promise<IssueDetails>;
  create(issue: NewIssue): Promise<Issue>;
  delete(id: string, deletion: IssueDeletion): Promise<void>;
};
