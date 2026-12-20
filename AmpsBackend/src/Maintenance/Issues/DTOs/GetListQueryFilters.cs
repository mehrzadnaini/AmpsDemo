using System.ComponentModel.DataAnnotations;
using Maintenance.Devices.Models;
using Maintenance.Issues.Models;

namespace Maintenance.Issues.DTOs;

// Cursor is an issue id (UUIDv7, so ordered by creation time). Direction defaults to Older; Newer needs a cursor.
public sealed record GetListQueryFilters(
    [EnumDataType(typeof(IssueCategory))] IssueCategory? Category,
    [EnumDataType(typeof(IssueSeverity))] IssueSeverity? Severity,
    [EnumDataType(typeof(IssueSource))] IssueSource? Source,
    [EnumDataType(typeof(IssueStatus))] IssueStatus? Status,
    [EnumDataType(typeof(City))] City? City,
    int? StationId,
    int? DeviceId,
    [EnumDataType(typeof(IssueListScope))] IssueListScope? Scope,
    [StringLength(100)] string? Search,
    Guid? Cursor,
    [EnumDataType(typeof(IssueListDirection))] IssueListDirection? Direction,
    [Range(1, 100)] int? Limit
);
