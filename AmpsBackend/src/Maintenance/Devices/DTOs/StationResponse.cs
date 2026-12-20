using Maintenance.Devices.Models;

namespace Maintenance.Devices.DTOs;

public sealed record StationResponse(
    int Id,
    string Code,
    string Name,
    City City,
    double Latitude,
    double Longitude,
    bool IsActive
);
