using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record IssueResponse(
    Guid Id,
    string Title,
    IssueCategory Category,
    IssueSource Source,
    IssueStatus Status,
    IssueSeverity Severity,
    IssueStationResponse Station,
    IssueDeviceResponse Device,
    IssueUserResponse? AssignedTo,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    DateTimeOffset? ResolvedAt,
    uint Version
);
