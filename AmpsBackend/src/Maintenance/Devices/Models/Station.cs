using Maintenance.Data;
using Maintenance.Devices.Data;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Devices.Models;

[EntityTypeConfiguration(typeof(StationConfiguration))]
public class Station : AuditableEntity
{
    public int Id { get; set; }
    public required string Code { get; set; }
    public required string Name { get; set; }
    public required City City { get; set; }
    public required double Latitude { get; set; }
    public required double Longitude { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<Device> Devices { get; } = [];
}
