using Maintenance.Data;
using Maintenance.Users.Data;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Users.Models;

[EntityTypeConfiguration(typeof(UserConfiguration))]
public class User : AuditableEntity
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required UserRole Role { get; set; }
}
