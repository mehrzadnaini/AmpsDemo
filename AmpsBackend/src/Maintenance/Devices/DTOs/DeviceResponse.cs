using Maintenance.Devices.Models;

namespace Maintenance.Devices.DTOs;

public sealed record DeviceResponse(
    int Id,
    StationResponse Station,
    DeviceModel Model,
    string SerialNumber
);
