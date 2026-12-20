import { z } from "zod";

import { DESCRIPTION_MAX_LENGTH, optionalTextSchema, titleSchema } from "../issue-form";
import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_SOURCE_LABELS,
  type IssueCategory,
  type IssueSeverity,
  type IssueSource,
} from "../service";

const keysOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as [T, ...T[]];

export const newIssueSchema = z.object({
  title: titleSchema,
  description: optionalTextSchema(DESCRIPTION_MAX_LENGTH, "description"),
  category: z.enum(keysOf<IssueCategory>(ISSUE_CATEGORY_LABELS), { error: "Choose a category." }),
  source: z.enum(keysOf<IssueSource>(ISSUE_SOURCE_LABELS), { error: "Choose a source." }),
  severity: z.enum(keysOf<IssueSeverity>(ISSUE_SEVERITY_LABELS), { error: "Choose a severity." }),
  stationId: z.number({ error: "Choose a station." }),
  deviceId: z.number({ error: "Choose a device." }),
});

export type NewIssueFormInput = z.input<typeof newIssueSchema>;
export type NewIssueFormValues = z.output<typeof newIssueSchema>;
