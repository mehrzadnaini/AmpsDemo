using Maintenance.Data;
using Maintenance.Devices.Data;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Devices.Models;

[EntityTypeConfiguration(typeof(DeviceConfiguration))]
public class Device : AuditableEntity
{
    public int Id { get; set; }
    public required int StationId { get; set; }
    public Station? Station { get; set; }
    public required DeviceModel Model { get; set; }
    public required string SerialNumber { get; set; }
    public bool IsActive { get; set; } = true;
}
