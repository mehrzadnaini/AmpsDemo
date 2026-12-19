using Maintenance.Devices.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maintenance.Devices.Data;

public sealed class StationConfiguration : IEntityTypeConfiguration<Station>
{
    public void Configure(EntityTypeBuilder<Station> builder)
    {
        builder.ToTable(table =>
        {
            // Codes are compared case-sensitively, so keeping them uppercase makes the unique index ignore case.
            table.HasCheckConstraint("ck_stations_code_upper", "code = upper(code)");
            table.HasCheckConstraint("ck_stations_latitude", "latitude BETWEEN -90 AND 90");
            table.HasCheckConstraint("ck_stations_longitude", "longitude BETWEEN -180 AND 180");
        });

        builder.Property(s => s.Code).HasMaxLength(20);
        builder.Property(s => s.Name).HasMaxLength(100);
        builder.Property(s => s.City).HasConversion<string>().HasMaxLength(50);

        builder.HasIndex(s => s.Code).IsUnique();
        builder.HasIndex(s => s.City);
    }
}
