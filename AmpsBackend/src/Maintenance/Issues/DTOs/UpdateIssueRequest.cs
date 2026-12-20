using System.ComponentModel.DataAnnotations;
using Maintenance.Common;
using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record UpdateIssueRequest(
    [Required, StringLength(120), MinTrimmedLength(2)] string Title,
    [StringLength(500)] string? Description,
    [Required, EnumDataType(typeof(IssueCategory))] IssueCategory Category,
    [Required, EnumDataType(typeof(IssueSeverity))] IssueSeverity Severity,
    [Required, EnumDataType(typeof(IssueStatus))] IssueStatus Status,
    int? AssignedToId,
    [StringLength(500)] string? ResolutionNote,
    uint Version
);
