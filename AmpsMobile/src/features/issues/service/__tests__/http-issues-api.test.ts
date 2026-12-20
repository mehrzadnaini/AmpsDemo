import type { IssueResponse } from "@api";
import { ApiError } from "@utils";

import { createHttpIssuesApi } from "../http-issues-api";

const DTO: IssueResponse = {
  id: "0193f1a2-0000-7000-8000-000000000001",
  title: "Damaged connector",
  category: "Connector",
  source: "Inspection",
  status: "InProgress",
  severity: "High",
  station: { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm" },
  device: { id: 7, serial_number: "A2-100001", model: "Aura2" },
  assigned_to: { id: 3, name: "Technician 3" },
  created_at: "2026-12-20T08:00:00Z",
  updated_at: "2026-12-20T09:00:00Z",
  resolved_at: null,
  version: 42,
};

function succeeding<T>(data: T) {
  return jest.fn(async () => ({ data, error: undefined, request: {} as Request, response: { status: 200 } as Response }));
}

describe("createHttpIssuesApi", () => {
  it("maps a page of issues to app models", async () => {
    const list = succeeding({ items: [DTO], next_cursor: DTO.id, has_more: true });
    const api = createHttpIssuesApi({ list: list as never });

    const page = await api.list({ filters: {} });

    expect(page).toEqual({
      issues: [
        {
          id: DTO.id,
          title: "Damaged connector",
          category: "Connector",
          source: "Inspection",
          status: "InProgress",
          severity: "High",
          station: { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm" },
          device: { id: 7, serialNumber: "A2-100001", model: "Aura2" },
          assignedTo: { id: 3, name: "Technician 3" },
          createdAt: "2026-12-20T08:00:00Z",
          updatedAt: "2026-12-20T09:00:00Z",
          resolvedAt: null,
          version: 42,
        },
      ],
      nextCursor: DTO.id,
      hasMore: true,
    });
  });

  it("maps a missing assignee and cursor to null", async () => {
    const list = succeeding({ items: [{ ...DTO, assigned_to: null }], has_more: false });
    const page = await createHttpIssuesApi({ list: list as never }).list({ filters: {} });

    expect(page.issues[0].assignedTo).toBeNull();
    expect(page.nextCursor).toBeNull();
  });

  it("sends filters, cursor and direction with the API's query names", async () => {
    const list = succeeding({ items: [], has_more: false });
    await createHttpIssuesApi({ list: list as never }).list({
      filters: { status: "Open", category: "Cable", city: "Malmo", stationId: 8, deviceId: 7, scope: "Assigned", search: "  cable  " },
      cursor: "abc",
      direction: "newer",
      limit: 100,
    });

    expect(list).toHaveBeenCalledWith({
      query: expect.objectContaining({
        status: "Open",
        category: "Cable",
        city: "Malmo",
        station_id: 8,
        device_id: 7,
        scope: "Assigned",
        search: "cable",
        cursor: "abc",
        direction: "Newer",
        limit: 100,
      }),
    });
  });

  it("leaves out a blank search", async () => {
    const list = succeeding({ items: [], has_more: false });
    await createHttpIssuesApi({ list: list as never }).list({ filters: { search: "   " } });

    expect(list).toHaveBeenCalledWith({ query: expect.objectContaining({ search: undefined }) });
  });

  it("sends a new issue with the API's field names and returns the created issue", async () => {
    const create = succeeding(DTO);
    const issue = await createHttpIssuesApi({ create: create as never }).create({
      title: "Damaged connector",
      category: "Connector",
      source: "Inspection",
      severity: "High",
      deviceId: 7,
    });

    expect(create).toHaveBeenCalledWith({
      body: expect.objectContaining({ title: "Damaged connector", device_id: 7, severity: "High" }),
    });
    expect(issue.id).toBe(DTO.id);
  });

  it("throws a validation ApiError with the field errors on a 400", async () => {
    const create = jest.fn(async () => ({
      data: undefined,
      error: { title: "INVALID_DEVICE", errors: { device_id: ["INVALID_DEVICE"] } },
      request: {} as Request,
      response: { status: 400 } as Response,
    }));
    const api = createHttpIssuesApi({ create: create as never });

    const failure = api.create({ title: "x y", category: "Cable", source: "Inspection", severity: "Low", deviceId: 999 });

    await expect(failure).rejects.toBeInstanceOf(ApiError);
    await expect(failure).rejects.toMatchObject({ kind: "validation", fieldErrors: { device_id: ["INVALID_DEVICE"] } });
  });

  it("gets an issue's details with the history mapped to app models", async () => {
    const get = succeeding({
      issue: DTO,
      description: "Cracked casing",
      reported_by: { id: 2, name: "Technician 1" },
      resolution_note: null,
      history: [
        {
          id: 10,
          type: "Updated",
          from_status: null,
          to_status: null,
          changes: [{ field: "Severity", old_value: "Low", new_value: "High" }],
          note: null,
          changed_by: null,
          occurred_at: "2026-12-20T09:00:00Z",
        },
      ],
    });

    const details = await createHttpIssuesApi({ get: get as never }).get(DTO.id);

    expect(get).toHaveBeenCalledWith({ path: { id: DTO.id } });
    expect(details).toMatchObject({
      issue: { id: DTO.id, device: { serialNumber: "A2-100001" } },
      description: "Cracked casing",
      reportedBy: { id: 2, name: "Technician 1" },
      resolutionNote: null,
      history: [
        {
          id: 10,
          type: "Updated",
          fromStatus: null,
          changes: [{ field: "Severity", oldValue: "Low", newValue: "High" }],
          changedBy: null,
          occurredAt: "2026-12-20T09:00:00Z",
        },
      ],
    });
  });

  it("throws a notFound ApiError for an unknown issue", async () => {
    const get = jest.fn(async () => ({
      data: undefined,
      error: { title: "ISSUE_NOT_FOUND" },
      request: {} as Request,
      response: { status: 404 } as Response,
    }));

    await expect(createHttpIssuesApi({ get: get as never }).get("missing")).rejects.toMatchObject({ kind: "notFound" });
  });

  it("saves an edit with the API's field names and returns the saved details", async () => {
    const update = succeeding({ issue: { ...DTO, status: "Resolved" }, description: null, reported_by: null, resolution_note: "Done", history: [] });

    const saved = await createHttpIssuesApi({ update: update as never }).update(DTO.id, {
      title: "Damaged connector",
      category: "Connector",
      severity: "High",
      status: "Resolved",
      assignedToId: 3,
      resolutionNote: "Done",
      version: 42,
    });

    expect(update).toHaveBeenCalledWith({
      path: { id: DTO.id },
      body: {
        title: "Damaged connector",
        description: undefined,
        category: "Connector",
        severity: "High",
        status: "Resolved",
        assigned_to_id: 3,
        resolution_note: "Done",
        version: 42,
      },
    });
    expect(saved).toMatchObject({ issue: { status: "Resolved" }, resolutionNote: "Done" });
  });

  it("deletes an issue by id, sending the reason and note", async () => {
    const remove = succeeding(undefined);

    await createHttpIssuesApi({ remove: remove as never }).delete(DTO.id, { reason: "Duplicate", note: "Same as STO-001's" });

    expect(remove).toHaveBeenCalledWith({ path: { id: DTO.id }, body: { reason: "Duplicate", note: "Same as STO-001's" } });
  });

  it("throws a forbidden ApiError when the user may not delete the issue", async () => {
    const remove = jest.fn(async () => ({
      data: undefined,
      error: { title: "ISSUE_DELETE_FORBIDDEN" },
      request: {} as Request,
      response: { status: 403 } as Response,
    }));

    await expect(createHttpIssuesApi({ remove: remove as never }).delete(DTO.id, { reason: "WrongRecord" })).rejects.toMatchObject({ kind: "forbidden" });
  });
});
