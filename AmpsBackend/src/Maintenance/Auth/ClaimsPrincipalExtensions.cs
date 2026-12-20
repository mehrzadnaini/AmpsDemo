using System.Security.Claims;
using Maintenance.Users.Models;

namespace Maintenance.Auth;

// The fallback policy only lets validated tokens through, and TokenService always writes these claims,
// so a missing one is a setup bug (500), not a client error.
public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal user) =>
        int.Parse(
            user.FindFirstValue(AuthClaims.UserId)
                ?? throw new InvalidOperationException("The signed-in user has no id claim.")
        );

    public static UserRole GetUserRole(this ClaimsPrincipal user) =>
        Enum.Parse<UserRole>(
            user.FindFirstValue(AuthClaims.Role)
                ?? throw new InvalidOperationException("The signed-in user has no role claim.")
        );
}
