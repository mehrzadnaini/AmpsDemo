using Maintenance.Users.Models;

namespace Maintenance.Auth.DTOs;

public sealed record CurrentUserResponse(int Id, string Name, string Email, UserRole Role)
{
    public static CurrentUserResponse From(User user) => new(user.Id, user.Name, user.Email, user.Role);
}
