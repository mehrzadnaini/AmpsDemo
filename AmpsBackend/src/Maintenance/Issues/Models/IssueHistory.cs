using Maintenance.Issues.Data;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Issues.Models;

[EntityTypeConfiguration(typeof(IssueHistoryConfiguration))]
public class IssueHistory
{
    public long Id { get; set; }

    public required Guid IssueId { get; set; }
    public Issue? Issue { get; set; }

    public required IssueHistoryType Type { get; set; }
    public IssueStatus? FromStatus { get; set; }
    public IssueStatus? ToStatus { get; set; }
    public List<IssueFieldChange> Changes { get; set; } = [];
    public string? Note { get; set; }

    public int? ChangedById { get; set; }
    public User? ChangedBy { get; set; }

    public required DateTimeOffset OccurredAt { get; set; }
}
