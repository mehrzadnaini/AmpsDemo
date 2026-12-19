using Maintenance.Devices.Data;
using Maintenance.Users.Data;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Data;

// Development only. Each seeder adds just the rows that are missing, so it can run against an existing database.
public static class DemoDataSeeder
{
    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        await DemoUserSeeder.SeedAsync(context, ct);
        await DemoStationSeeder.SeedAsync(context, ct);
        await DemoDeviceSeeder.SeedAsync(context, ct);
    }
}
