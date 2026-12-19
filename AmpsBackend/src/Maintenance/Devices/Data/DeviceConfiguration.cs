using Maintenance.Devices.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maintenance.Devices.Data;

public sealed class DeviceConfiguration : IEntityTypeConfiguration<Device>
{
    public void Configure(EntityTypeBuilder<Device> builder)
    {
        builder.ToTable(table =>
            table.HasCheckConstraint("ck_devices_serial_number_upper", "serial_number = upper(serial_number)")
        );

        builder.Property(d => d.Model).HasConversion<string>().HasMaxLength(30);
        builder.Property(d => d.SerialNumber).HasMaxLength(50);

        builder.HasIndex(d => d.SerialNumber).IsUnique();

        // Restrict: a station with devices is deactivated, never deleted, so device and issue history stays.
        builder
            .HasOne(d => d.Station)
            .WithMany(s => s.Devices)
            .HasForeignKey(d => d.StationId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
