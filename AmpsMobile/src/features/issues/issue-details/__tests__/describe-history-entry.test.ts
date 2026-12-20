import type { IssueHistoryEntry } from "../../service";
import { describeHistoryEntry } from "../describe-history-entry";

function entry(overrides: Partial<IssueHistoryEntry>): IssueHistoryEntry {
  return {
    id: 1,
    type: "Created",
    fromStatus: null,
    toStatus: null,
    changes: [],
    note: null,
    changedBy: { id: 2, name: "Technician 1" },
    occurredAt: "2026-12-20T08:00:00Z",
    ...overrides,
  };
}

describe("describeHistoryEntry", () => {
  it("describes the creation and who logged it", () => {
    expect(describeHistoryEntry(entry({ type: "Created" }))).toEqual({ title: "Logged", details: [], actor: "Technician 1" });
  });

  it("names monitoring when no user recorded the event", () => {
    expect(describeHistoryEntry(entry({ changedBy: null })).actor).toBe("Monitoring");
  });

  it("shows a status change with display labels, and its note", () => {
    const text = describeHistoryEntry(entry({ type: "StatusChanged", fromStatus: "Open", toStatus: "InProgress", note: "On my way." }));

    expect(text.title).toBe("Status changed: Open → In progress");
    expect(text.details).toEqual(["On my way."]);
  });

  it("lists each edited field with readable values", () => {
    const text = describeHistoryEntry(
      entry({
        type: "Updated",
        changes: [
          { field: "Severity", oldValue: "Low", newValue: "Critical" },
          { field: "Category", oldValue: "Other", newValue: "PhysicalDamage" },
          { field: "Description", oldValue: null, newValue: "Cracked casing" },
        ],
      }),
    );

    expect(text.title).toBe("Edited");
    expect(text.details).toEqual(["Severity: Low → Critical", "Category: Other → Physical damage", "Description: none → Cracked casing"]);
  });

  it("falls back to the raw field name and value for fields it doesn't know", () => {
    const text = describeHistoryEntry(entry({ type: "Updated", changes: [{ field: "Priority", oldValue: "1", newValue: "2" }] }));

    expect(text.details).toEqual(["Priority: 1 → 2"]);
  });

  it("says assigned or unassigned, as the API gives only the assignee's id", () => {
    const assigned = entry({ type: "Assigned", changes: [{ field: "AssignedToId", oldValue: null, newValue: "8" }] });
    const unassigned = entry({ type: "Assigned", changes: [{ field: "AssignedToId", oldValue: "8", newValue: null }] });

    expect(describeHistoryEntry(assigned)).toMatchObject({ title: "Assigned", details: [] });
    expect(describeHistoryEntry(unassigned).title).toBe("Unassigned");
  });

  it("shows a note as its detail", () => {
    expect(describeHistoryEntry(entry({ type: "Commented", note: "Replaced the cable." }))).toMatchObject({
      title: "Note added",
      details: ["Replaced the cable."],
    });
  });
});
