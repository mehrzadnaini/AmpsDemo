using Maintenance.Devices.Data;
using Maintenance.Issues.Data;
using Maintenance.Users.Data;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Data;

// Development only. Reference data (users, stations, devices) is added row by row where missing, so it can run
// against an existing database; issues are seeded only into an empty table.
public static class DemoDataSeeder
{
    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        await DemoUserSeeder.SeedAsync(context, ct);
        await DemoStationSeeder.SeedAsync(context, ct);
        await DemoDeviceSeeder.SeedAsync(context, ct);
        // EF calls seeding from its options callback, outside dependency injection, so the app's TimeProvider isn't reachable here.
        await DemoIssueSeeder.SeedAsync(context, TimeProvider.System, ct);
    }
}
