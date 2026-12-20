import { z } from "zod";

// Same limits as the API's create and update requests, so most mistakes are caught before sending.
export const TITLE_MIN_LENGTH = 2;
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 500;
export const RESOLUTION_NOTE_MAX_LENGTH = 500;

export const titleSchema = z
  .string()
  .trim()
  .min(TITLE_MIN_LENGTH, `Enter a title of at least ${TITLE_MIN_LENGTH} characters.`)
  .max(TITLE_MAX_LENGTH, `Keep the title to ${TITLE_MAX_LENGTH} characters.`);

/** Optional text: trimmed, and left out when blank. */
export function optionalTextSchema(maxLength: number, name: string) {
  return z
    .string()
    .trim()
    .max(maxLength, `Keep the ${name} to ${maxLength} characters.`)
    .transform((text) => text || undefined);
}
