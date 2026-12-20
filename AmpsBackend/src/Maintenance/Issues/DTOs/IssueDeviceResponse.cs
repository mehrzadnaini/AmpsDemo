using Maintenance.Devices.Models;

namespace Maintenance.Issues.DTOs;

public sealed record IssueDeviceResponse(int Id, string SerialNumber, DeviceModel Model);
