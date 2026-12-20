namespace Maintenance.Issues.DTOs;

// Values are text, as stored: a severity, a user id or free text depending on the field.
public sealed record IssueFieldChangeResponse(string Field, string? OldValue, string? NewValue);
