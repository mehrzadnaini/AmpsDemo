import {
  deleteApiV1IssuesById,
  getApiV1Issues,
  getApiV1IssuesById,
  postApiV1Issues,
  putApiV1IssuesById,
  type IssueDetailsResponse,
  type IssueHistoryResponse,
  type IssuePageResponse,
  type IssueResponse,
} from "@api";
import { unwrap } from "@utils";

import type { Issue, IssueDetails, IssueHistoryEntry, IssueListRequest, IssuesApi } from "./types";

export type HttpIssuesApiDeps = {
  list?: typeof getApiV1Issues;
  get?: typeof getApiV1IssuesById;
  update?: typeof putApiV1IssuesById;
  create?: typeof postApiV1Issues;
  remove?: typeof deleteApiV1IssuesById;
};

const DIRECTIONS = { older: "Older", newer: "Newer" } as const;

export function toIssue(dto: IssueResponse): Issue {
  return {
    id: dto.id,
    title: dto.title,
    category: dto.category,
    source: dto.source,
    status: dto.status,
    severity: dto.severity,
    station: { id: dto.station.id, code: dto.station.code, name: dto.station.name, city: dto.station.city },
    device: { id: dto.device.id, serialNumber: dto.device.serial_number, model: dto.device.model },
    assignedTo: dto.assigned_to ? { id: dto.assigned_to.id, name: dto.assigned_to.name } : null,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    resolvedAt: dto.resolved_at ?? null,
    version: dto.version,
  };
}

function toHistoryEntry(dto: IssueHistoryResponse): IssueHistoryEntry {
  return {
    id: dto.id,
    type: dto.type,
    fromStatus: dto.from_status ?? null,
    toStatus: dto.to_status ?? null,
    changes: dto.changes.map((change) => ({
      field: change.field,
      oldValue: change.old_value ?? null,
      newValue: change.new_value ?? null,
    })),
    note: dto.note ?? null,
    changedBy: dto.changed_by ? { id: dto.changed_by.id, name: dto.changed_by.name } : null,
    occurredAt: dto.occurred_at,
  };
}

export function toIssueDetails(dto: IssueDetailsResponse): IssueDetails {
  return {
    issue: toIssue(dto.issue),
    description: dto.description ?? null,
    reportedBy: dto.reported_by ? { id: dto.reported_by.id, name: dto.reported_by.name } : null,
    resolutionNote: dto.resolution_note ?? null,
    history: dto.history.map(toHistoryEntry),
  };
}

function toQuery({ filters, cursor, direction, limit }: IssueListRequest) {
  return {
    category: filters.category,
    severity: filters.severity,
    source: filters.source,
    status: filters.status,
    city: filters.city,
    station_id: filters.stationId,
    device_id: filters.deviceId,
    scope: filters.scope,
    search: filters.search?.trim() || undefined,
    cursor,
    direction: direction && DIRECTIONS[direction],
    limit,
  };
}

export function createHttpIssuesApi({
  list = getApiV1Issues,
  get = getApiV1IssuesById,
  update = putApiV1IssuesById,
  create = postApiV1Issues,
  remove = deleteApiV1IssuesById,
}: HttpIssuesApiDeps = {}): IssuesApi {
  return {
    async get(id) {
      return toIssueDetails(unwrap<IssueDetailsResponse>(await get({ path: { id } })));
    },
    async update(id, changes) {
      const saved = await update({
        path: { id },
        body: {
          title: changes.title,
          description: changes.description,
          category: changes.category,
          severity: changes.severity,
          status: changes.status,
          assigned_to_id: changes.assignedToId,
          resolution_note: changes.resolutionNote,
          version: changes.version,
        },
      });
      return toIssueDetails(unwrap<IssueDetailsResponse>(saved));
    },
    async list(request) {
      const page = unwrap<IssuePageResponse>(await list({ query: toQuery(request) }));
      return { issues: page.items.map(toIssue), nextCursor: page.next_cursor ?? null, hasMore: page.has_more };
    },
    async create(issue) {
      const created = unwrap<IssueResponse>(
        await create({
          body: {
            title: issue.title,
            description: issue.description,
            category: issue.category,
            source: issue.source,
            severity: issue.severity,
            device_id: issue.deviceId,
          },
        }),
      );
      return toIssue(created);
    },
    async delete(id, { reason, note }) {
      unwrap(await remove({ path: { id }, body: { reason, note } }));
    },
  };
}
