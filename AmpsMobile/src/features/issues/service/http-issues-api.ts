import { getApiV1Issues, postApiV1Issues, type IssuePageResponse, type IssueResponse } from "@api";
import { unwrap } from "@utils";

import type { Issue, IssueListRequest, IssuesApi } from "./types";

export type HttpIssuesApiDeps = {
  list?: typeof getApiV1Issues;
  create?: typeof postApiV1Issues;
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

function toQuery({ filters, cursor, direction, limit }: IssueListRequest) {
  return {
    category: filters.category,
    severity: filters.severity,
    source: filters.source,
    status: filters.status,
    city: filters.city,
    station_id: filters.stationId,
    device_id: filters.deviceId,
    search: filters.search?.trim() || undefined,
    cursor,
    direction: direction && DIRECTIONS[direction],
    limit,
  };
}

export function createHttpIssuesApi({ list = getApiV1Issues, create = postApiV1Issues }: HttpIssuesApiDeps = {}): IssuesApi {
  return {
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
  };
}
