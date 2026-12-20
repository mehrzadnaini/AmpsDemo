import type { AuthUser } from "@features/auth";

import type { IssueDetails } from "../service";

// The same rule the API enforces (403 otherwise); here it only decides whether to offer Delete.
export const canDeleteIssue = (user: AuthUser, details: IssueDetails) =>
  user.role === "Admin" || details.reportedBy?.id === user.id;
