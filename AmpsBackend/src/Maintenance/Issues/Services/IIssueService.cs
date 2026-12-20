using Maintenance.Issues.DTOs;
using Maintenance.Users.Models;

namespace Maintenance.Issues.Services;

public interface IIssueService
{
    Task<IssueResponse> CreateAsync(int userId, CreateIssueRequest request, CancellationToken ct);
    Task<IssuePageResponse> GetIssueListAsync(int userId, GetListQueryFilters filters, CancellationToken ct);
    Task<IssueDetailsResponse> GetByIdAsync(Guid id, CancellationToken ct);
    Task<IssueDetailsResponse> UpdateAsync(
        int userId,
        UserRole role,
        Guid id,
        UpdateIssueRequest request,
        CancellationToken ct
    );
    Task DeleteAsync(int userId, UserRole role, Guid id, DeleteIssueRequest request, CancellationToken ct);
}
