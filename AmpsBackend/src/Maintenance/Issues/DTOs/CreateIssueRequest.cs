using System.ComponentModel.DataAnnotations;
using Maintenance.Common;
using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record CreateIssueRequest(
    [Required, StringLength(120), MinTrimmedLength(2)] string Title,
    [StringLength(500)] string? Description,
    [Required, EnumDataType(typeof(IssueCategory))] IssueCategory Category,
    [Required, EnumDataType(typeof(IssueSource))] IssueSource Source,
    [Required, EnumDataType(typeof(IssueSeverity))] IssueSeverity Severity,
    [Range(1, int.MaxValue)] int DeviceId
);
