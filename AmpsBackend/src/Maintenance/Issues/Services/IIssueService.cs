using Maintenance.Issues.DTOs;

namespace Maintenance.Issues.Services;

public interface IIssueService
{
    Task<IssueResponse> CreateAsync(int userId, CreateIssueRequest request, CancellationToken ct);
    Task<IssuePageResponse> GetIssueListAsync(GetListQueryFilters filters, CancellationToken ct);
}
