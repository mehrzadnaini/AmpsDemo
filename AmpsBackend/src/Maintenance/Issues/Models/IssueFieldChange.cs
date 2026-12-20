namespace Maintenance.Issues.Models;

// Values are stored as text so one list can hold fields of any type (title, severity, assignee id…).
public sealed class IssueFieldChange
{
    public required string Field { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
}
