using Maintenance.Data;
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;

namespace Maintenance.Tests;

// One PostgreSQL container for the whole collection: check constraints, query filters, xmin
// concurrency and ILIKE only behave like production on the real provider, not in memory.
public sealed class PostgresFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:18").Build();

    public string ConnectionString => _container.GetConnectionString();
    public DbContextOptions<AppDbContext> Options { get; private set; } = null!;

    public async ValueTask InitializeAsync()
    {
        await _container.StartAsync();
        Options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(ConnectionString)
            .UseSnakeCaseNamingConvention()
            .Options;
        await using var context = new AppDbContext(Options, TimeProvider.System);
        await context.Database.MigrateAsync();
    }

    public async ValueTask DisposeAsync() => await _container.DisposeAsync();
}

[CollectionDefinition(Name)]
public sealed class PostgresCollection : ICollectionFixture<PostgresFixture>
{
    public const string Name = "Postgres";
}
