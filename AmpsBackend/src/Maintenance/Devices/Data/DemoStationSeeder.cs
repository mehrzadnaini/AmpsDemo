using Maintenance.Devices.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Devices.Data;

public static class DemoStationSeeder
{
    private static Station[] CreateDemoStations() =>
        [
            new()
            {
                Code = "STO-001",
                Name = "T-Centralen",
                City = City.Stockholm,
                Latitude = 59.3310,
                Longitude = 18.0590,
            },
            new()
            {
                Code = "STO-002",
                Name = "Medborgarplatsen",
                City = City.Stockholm,
                Latitude = 59.3143,
                Longitude = 18.0735,
            },
            new()
            {
                Code = "STO-003",
                Name = "Stureplan",
                City = City.Stockholm,
                Latitude = 59.3355,
                Longitude = 18.0739,
            },
            new()
            {
                Code = "STO-004",
                Name = "Kista Galleria",
                City = City.Stockholm,
                Latitude = 59.4033,
                Longitude = 17.9446,
            },
            new()
            {
                Code = "STO-005",
                Name = "Liljeholmen",
                City = City.Stockholm,
                Latitude = 59.3105,
                Longitude = 18.0230,
            },
            new()
            {
                Code = "STO-006",
                Name = "Hammarby Sjöstad",
                City = City.Stockholm,
                Latitude = 59.3040,
                Longitude = 18.1030,
                IsActive = false,
            },
            new()
            {
                Code = "GOT-001",
                Name = "Nordstan",
                City = City.Gothenburg,
                Latitude = 57.7089,
                Longitude = 11.9695,
            },
            new()
            {
                Code = "MMX-001",
                Name = "Hyllie",
                City = City.Malmo,
                Latitude = 55.5636,
                Longitude = 12.9756,
            },
            new()
            {
                Code = "OSL-001",
                Name = "Oslo S",
                City = City.Oslo,
                Latitude = 59.9111,
                Longitude = 10.7528,
            },
            new()
            {
                Code = "CPH-001",
                Name = "Ørestad",
                City = City.Copenhagen,
                Latitude = 55.6295,
                Longitude = 12.5790,
            },
        ];

    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        var stations = context.Set<Station>();
        var existingCodes = await stations.Select(s => s.Code).ToHashSetAsync(ct);

        stations.AddRange(CreateDemoStations().Where(s => !existingCodes.Contains(s.Code)));

        await context.SaveChangesAsync(ct);
    }
}
