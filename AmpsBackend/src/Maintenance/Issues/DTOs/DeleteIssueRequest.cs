using System.ComponentModel.DataAnnotations;
using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

public sealed record DeleteIssueRequest(
    [Required, EnumDataType(typeof(IssueDeleteReason))] IssueDeleteReason Reason,
    [StringLength(500)] string? Note
);
