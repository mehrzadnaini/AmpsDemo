using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record IssueDetailsResponse(
    IssueResponse Issue,
    string? Description,
    IssueUserResponse? ReportedBy,
    string? ResolutionNote,
    IReadOnlyList<IssueHistoryResponse> History
);
