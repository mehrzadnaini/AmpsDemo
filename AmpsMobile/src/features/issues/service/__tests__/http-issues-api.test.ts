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
      filters: { status: "Open", category: "Cable", city: "Malmo", stationId: 8, deviceId: 7, search: "  cable  " },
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
});
