using Maintenance.Users.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Users.Data;

// Seeded at runtime rather than with HasData: PasswordHasher salts every hash randomly,
// so HasData would rewrite these rows in every new migration.
public static class DemoUserSeeder
{
    public const string Password = "demo1234";

    private static readonly (string Name, string Email, UserRole Role)[] DemoUsers =
    [
        ("Demo Technician", "demo@amps.dev", UserRole.Technician),
        ("Demo Admin", "admin@amps.dev", UserRole.Admin),
    ];

    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        var users = context.Set<User>();
        if (await users.AnyAsync(ct))
        {
            return;
        }

        var hasher = new PasswordHasher<User>();
        foreach (var (name, email, role) in DemoUsers)
        {
            var user = new User
            {
                Name = name,
                Email = email,
                PasswordHash = string.Empty,
                Role = role,
            };
            user.PasswordHash = hasher.HashPassword(user, Password);
            users.Add(user);
        }

        await context.SaveChangesAsync(ct);
    }
}
