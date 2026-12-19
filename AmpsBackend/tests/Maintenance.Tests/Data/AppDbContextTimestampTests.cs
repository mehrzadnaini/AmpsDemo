using Maintenance.Data;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Tests.Data;

// Uses the in-memory provider: timestamp stamping happens in SaveChanges, before any
// provider is involved, so it doesn't need PostgreSQL.
public class AppDbContextTimestampTests
{
    private static readonly DateTimeOffset Start = new(2026, 1, 1, 9, 0, 0, TimeSpan.Zero);

    private readonly FakeTimeProvider _clock = new(Start);
    private readonly DbContextOptions<AppDbContext> _options = new DbContextOptionsBuilder<AppDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    private AppDbContext NewContext() => new(_options, _clock);

    private static User NewUser() =>
        new()
        {
            Name = "Ana",
            Email = "ana@example.com",
            PasswordHash = "hash",
            Role = UserRole.Technician,
        };

    private async Task<int> AddUserAsync(CancellationToken ct)
    {
        await using var db = NewContext();
        var user = NewUser();
        db.Users.Add(user);
        await db.SaveChangesAsync(ct);
        return user.Id;
    }

    private async Task<User> LoadUserAsync(int id, CancellationToken ct)
    {
        await using var db = NewContext();
        return await db.Users.SingleAsync(u => u.Id == id, ct);
    }

    [Fact]
    public async Task Adding_sets_created_and_updated_to_now()
    {
        var ct = TestContext.Current.CancellationToken;

        var id = await AddUserAsync(ct);

        var user = await LoadUserAsync(id, ct);
        Assert.Equal(Start, user.CreatedAt);
        Assert.Equal(Start, user.UpdatedAt);
    }

    [Fact]
    public async Task Updating_moves_updated_at_and_keeps_created_at()
    {
        var ct = TestContext.Current.CancellationToken;
        var id = await AddUserAsync(ct);
        _clock.Advance(TimeSpan.FromHours(2));

        await using (var db = NewContext())
        {
            var user = await db.Users.SingleAsync(u => u.Id == id, ct);
            user.Name = "Ana B";
            await db.SaveChangesAsync(ct);
        }

        var updated = await LoadUserAsync(id, ct);
        Assert.Equal(Start, updated.CreatedAt);
        Assert.Equal(Start.AddHours(2), updated.UpdatedAt);
    }

    [Fact]
    public async Task Updating_ignores_a_changed_created_at()
    {
        var ct = TestContext.Current.CancellationToken;
        var id = await AddUserAsync(ct);

        await using (var db = NewContext())
        {
            var user = await db.Users.SingleAsync(u => u.Id == id, ct);
            user.Name = "Ana B";
            user.CreatedAt = DateTimeOffset.UnixEpoch;
            await db.SaveChangesAsync(ct);
        }

        var updated = await LoadUserAsync(id, ct);
        Assert.Equal(Start, updated.CreatedAt);
    }

    [Fact]
    public async Task Synchronous_save_also_stamps_updated_at()
    {
        var ct = TestContext.Current.CancellationToken;
        var id = await AddUserAsync(ct);
        _clock.Advance(TimeSpan.FromHours(3));

        await using (var db = NewContext())
        {
            var user = await db.Users.SingleAsync(u => u.Id == id, ct);
            user.Role = UserRole.Admin;
            db.SaveChanges();
        }

        var updated = await LoadUserAsync(id, ct);
        Assert.Equal(Start.AddHours(3), updated.UpdatedAt);
    }
}
