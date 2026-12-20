import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import type { Issue, IssuePage, IssuesApi } from "../types";

let nextId = 0;

/** Ids are zero-padded so they sort like the API's UUIDv7s: a higher number is newer. */
export function makeIssue(overrides: Partial<Issue> = {}): Issue {
  nextId += 1;
  return {
    id: `issue-${String(nextId).padStart(4, "0")}`,
    title: "Damaged connector",
    category: "Connector",
    source: "Inspection",
    status: "Open",
    severity: "High",
    station: { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm" },
    device: { id: 7, serialNumber: "A2-100001", model: "Aura2" },
    assignedTo: null,
    createdAt: "2026-12-20T08:00:00Z",
    updatedAt: "2026-12-20T08:00:00Z",
    resolvedAt: null,
    version: 1,
    ...overrides,
  };
}

export function makePage(issues: Issue[], hasMore = false): IssuePage {
  return { issues, nextCursor: issues.at(-1)?.id ?? null, hasMore };
}

export function createFakeApi(overrides: Partial<IssuesApi> = {}): jest.Mocked<IssuesApi> {
  return {
    list: jest.fn(async () => makePage([])),
    get: jest.fn(async (id: string) => ({ issue: makeIssue({ id }), description: null, reportedBy: null, resolutionNote: null, history: [] })),
    create: jest.fn(async () => makeIssue()),
    update: jest.fn(async (id: string) => ({ issue: makeIssue({ id }), description: null, reportedBy: null, resolutionNote: null, history: [] })),
    delete: jest.fn(async () => undefined),
    ...overrides,
  } as jest.Mocked<IssuesApi>;
}

export function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
}

export function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}
