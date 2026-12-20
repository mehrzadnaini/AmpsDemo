namespace Maintenance.Issues.DTOs;

public sealed record IssuePageResponse(
    IReadOnlyList<IssueResponse> Items,
    Guid? NextCursor,
    bool HasMore
);
