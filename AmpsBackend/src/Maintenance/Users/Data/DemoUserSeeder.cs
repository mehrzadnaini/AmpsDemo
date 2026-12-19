using Maintenance.Users.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Users.Data;

// Seeded at runtime rather than with HasData: PasswordHasher salts every hash randomly,
// so HasData would rewrite these rows in every new migration.
public static class DemoUserSeeder
{
    private const int TechnicianCount = 8;
    private const int AdminCount = 2;

    private sealed record DemoUser(string Name, string Email, string Password, UserRole Role);

    // Each password is the email's local part (technician1@amps.dev / technician1), so demo logins are easy to remember.
    private static readonly DemoUser[] DemoUsers =
    [
        .. Numbered("Technician", UserRole.Technician, TechnicianCount),
        .. Numbered("Admin", UserRole.Admin, AdminCount),
    ];

    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        var users = context.Set<User>();
        var existingEmails = await users.Select(u => u.Email).ToHashSetAsync(ct);
        var hasher = new PasswordHasher<User>();

        foreach (var demoUser in DemoUsers.Where(u => !existingEmails.Contains(u.Email)))
        {
            var user = new User
            {
                Name = demoUser.Name,
                Email = demoUser.Email,
                PasswordHash = string.Empty,
                Role = demoUser.Role,
            };
            user.PasswordHash = hasher.HashPassword(user, demoUser.Password);
            users.Add(user);
        }

        await context.SaveChangesAsync(ct);
    }

    private static IEnumerable<DemoUser> Numbered(string title, UserRole role, int count) =>
        Enumerable
            .Range(1, count)
            .Select(n =>
            {
                var login = $"{title.ToLowerInvariant()}{n}";
                return new DemoUser($"{title} {n}", $"{login}@amps.dev", login, role);
            });
}
