import { z } from "zod";

import { DESCRIPTION_MAX_LENGTH, optionalTextSchema, RESOLUTION_NOTE_MAX_LENGTH, titleSchema } from "../issue-form";
import { ISSUE_SEVERITY_LABELS, ISSUE_STATUS_LABELS, type IssueSeverity, type IssueStatus } from "../service";

const keysOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as [T, ...T[]];

export const issueEditSchema = z.object({
  title: titleSchema,
  description: optionalTextSchema(DESCRIPTION_MAX_LENGTH, "description"),
  severity: z.enum(keysOf<IssueSeverity>(ISSUE_SEVERITY_LABELS)),
  status: z.enum(keysOf<IssueStatus>(ISSUE_STATUS_LABELS)),
  resolutionNote: optionalTextSchema(RESOLUTION_NOTE_MAX_LENGTH, "resolution note"),
});

export type IssueEditInput = z.input<typeof issueEditSchema>;
export type IssueEditValues = z.output<typeof issueEditSchema>;
