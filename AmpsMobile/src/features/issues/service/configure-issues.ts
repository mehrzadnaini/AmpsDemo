import type { IssuesApi } from "./types";

let activeApi: IssuesApi | null = null;

/** Sets the API the issue hooks use. Call once at startup; tests call it with a fake. */
export function configureIssues({ api }: { api: IssuesApi }): void {
  activeApi = api;
}

export function getIssuesApi(): IssuesApi {
  if (activeApi === null) {
    throw new Error("Call configureIssues() at startup before using the issue hooks.");
  }
  return activeApi;
}
