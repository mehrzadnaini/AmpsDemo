using Maintenance.Data;
using Maintenance.Devices.Models;
using Maintenance.Issues.Data;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Issues.Models;

[EntityTypeConfiguration(typeof(IssueConfiguration))]
public class Issue : AuditableEntity
{
    public Guid Id { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public required IssueCategory Category { get; set; }
    public required IssueSource Source { get; set; }
    public IssueStatus Status { get; set; } = IssueStatus.Open;
    public required IssueSeverity Severity { get; set; }

    public required int DeviceId { get; set; }
    public Device? Device { get; set; }

    public int? ReportedById { get; set; }
    public User? ReportedBy { get; set; }

    public int? AssignedToId { get; set; }
    public User? AssignedTo { get; set; }

    public string? ResolutionNote { get; set; }
    public DateTimeOffset? ResolvedAt { get; set; }

    public DateTimeOffset? DeletedAt { get; set; }
    public int? DeletedById { get; set; }
    public User? DeletedBy { get; set; }
    public IssueDeleteReason? DeleteReason { get; set; }
    public string? DeleteNote { get; set; }

    public ICollection<IssueHistory> History { get; } = [];
    public uint Version { get; set; }
}
