using Maintenance.Devices.Models;

namespace Maintenance.Issues.DTOs;

public sealed record IssueStationResponse(int Id, string Code, string Name, City City);
