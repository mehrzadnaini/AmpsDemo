using Maintenance.Devices.Models;
using Maintenance.Issues.Models;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Issues.Data;

public static class DemoIssueSeeder
{
    private const int IssueCount = 420;
    // A fixed seed gives every fresh database the same issues; only the dates move with "now".
    private const int RandomSeed = 2026;

    public static async Task SeedAsync(DbContext context, TimeProvider clock, CancellationToken ct)
    {
        var issues = context.Set<Issue>();
        // Issues are working data that users edit and delete, so they're only seeded into an empty table.
        if (await issues.IgnoreQueryFilters().AnyAsync(ct))
        {
            return;
        }

        var devices = await context.Set<Device>().OrderBy(d => d.Id).ToListAsync(ct);
        var users = await context.Set<User>().OrderBy(u => u.Id).ToListAsync(ct);
        var technicianIds = users.Where(u => u.Role == UserRole.Technician).Select(u => u.Id).ToArray();
        var adminIds = users.Where(u => u.Role == UserRole.Admin).Select(u => u.Id).ToArray();
        if (devices.Count == 0 || technicianIds.Length == 0 || adminIds.Length == 0)
        {
            return;
        }

        var generator = new DemoIssueGenerator(new Random(RandomSeed), clock.GetUtcNow(), devices, technicianIds, adminIds);
        var seeded = Enumerable.Range(0, IssueCount).Select(_ => generator.Next()).ToList();

        issues.AddRange(seeded.Select(s => s.Issue));
        await context.SaveChangesAsync(ct);

        // SaveChanges stamps CreatedAt/UpdatedAt with the current time; demo issues need dates spread over past months.
        foreach (var (issue, createdAt, updatedAt) in seeded)
        {
            await issues
                .IgnoreQueryFilters()
                .Where(i => i.Id == issue.Id)
                .ExecuteUpdateAsync(set => set.SetProperty(i => i.CreatedAt, createdAt).SetProperty(i => i.UpdatedAt, updatedAt), ct);
        }
    }
}
