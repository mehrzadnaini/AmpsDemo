import { z } from "zod";

import {
  ISSUE_CATEGORY_LABELS,
  ISSUE_SEVERITY_LABELS,
  ISSUE_SOURCE_LABELS,
  type IssueCategory,
  type IssueSeverity,
  type IssueSource,
} from "../service";

// Same limits as the API's CreateIssueRequest, so most mistakes are caught before sending.
export const TITLE_MIN_LENGTH = 2;
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 500;

const keysOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as [T, ...T[]];

export const newIssueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(TITLE_MIN_LENGTH, `Enter a title of at least ${TITLE_MIN_LENGTH} characters.`)
    .max(TITLE_MAX_LENGTH, `Keep the title to ${TITLE_MAX_LENGTH} characters.`),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Keep the description to ${DESCRIPTION_MAX_LENGTH} characters.`)
    .transform((description) => description || undefined),
  category: z.enum(keysOf<IssueCategory>(ISSUE_CATEGORY_LABELS), { error: "Choose a category." }),
  source: z.enum(keysOf<IssueSource>(ISSUE_SOURCE_LABELS), { error: "Choose a source." }),
  severity: z.enum(keysOf<IssueSeverity>(ISSUE_SEVERITY_LABELS), { error: "Choose a severity." }),
  stationId: z.number({ error: "Choose a station." }),
  deviceId: z.number({ error: "Choose a device." }),
});

export type NewIssueFormInput = z.input<typeof newIssueSchema>;
export type NewIssueFormValues = z.output<typeof newIssueSchema>;
