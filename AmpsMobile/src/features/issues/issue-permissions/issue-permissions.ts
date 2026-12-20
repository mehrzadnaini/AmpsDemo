import type { AuthUser } from "@features/auth";

import type { IssueDetails } from "../service";

// The rules the API enforces (403 otherwise); here they only decide which actions to offer.
export const canEditIssue = (user: AuthUser, { issue, reportedBy }: IssueDetails) =>
  user.role === "Admin" || reportedBy?.id === user.id || issue.assignedTo?.id === user.id;

export const canDeleteIssue = (user: AuthUser, details: IssueDetails) =>
  user.role === "Admin" || details.reportedBy?.id === user.id;
