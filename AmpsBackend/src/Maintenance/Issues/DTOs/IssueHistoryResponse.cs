using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record IssueHistoryResponse(
    long Id,
    IssueHistoryType Type,
    IssueStatus? FromStatus,
    IssueStatus? ToStatus,
    IReadOnlyList<IssueFieldChangeResponse> Changes,
    string? Note,
    IssueUserResponse? ChangedBy,
    DateTimeOffset OccurredAt
);
