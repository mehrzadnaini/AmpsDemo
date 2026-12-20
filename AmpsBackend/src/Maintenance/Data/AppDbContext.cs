using Maintenance.Devices.Models;
using Maintenance.Issues.Models;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options, TimeProvider clock)
    : DbContext(options)
{
    public DbSet<Device> Devices => Set<Device>();
    public DbSet<Issue> Issues => Set<Issue>();
    public DbSet<IssueHistory> IssueHistory => Set<IssueHistory>();
    public DbSet<Station> Stations => Set<Station>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // SaveChanges stamps CreatedAt; the default only covers rows inserted outside EF.
        var auditableTypes = modelBuilder
            .Model.GetEntityTypes()
            .Where(t => typeof(AuditableEntity).IsAssignableFrom(t.ClrType));

        foreach (var entityType in auditableTypes)
        {
            modelBuilder
                .Entity(entityType.ClrType)
                .Property(nameof(AuditableEntity.CreatedAt))
                .HasDefaultValueSql("now()");
        }
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        StampAuditableEntities();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(
        bool acceptAllChangesOnSuccess,
        CancellationToken cancellationToken = default
    )
    {
        StampAuditableEntities();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void StampAuditableEntities()
    {
        var now = clock.GetUtcNow();
        foreach (var entry in ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
                entry.Property(e => e.CreatedAt).IsModified = false;
            }
        }
    }
}
