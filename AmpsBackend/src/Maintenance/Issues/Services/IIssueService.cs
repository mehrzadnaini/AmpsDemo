using Maintenance.Issues.DTOs;

namespace Maintenance.Issues.Services;

public interface IIssueService
{
    Task<IssueResponse> CreateAsync(CreateIssueRequest request, int userId, CancellationToken ct);
    Task<List<IssueResponse>> GetIssueListAsync();
}
