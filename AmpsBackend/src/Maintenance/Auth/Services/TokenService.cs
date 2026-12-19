using System.Security.Claims;
using Maintenance.Users.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Maintenance.Auth.Services;

public sealed class TokenService(IOptions<JwtOptions> options, TimeProvider clock)
{
    private readonly JsonWebTokenHandler _handler = new();

    public (string Token, DateTimeOffset ExpiresAt) Create(User user)
    {
        var jwt = options.Value;
        var issuedAt = clock.GetUtcNow();
        var expiresAt = issuedAt.AddMinutes(jwt.AccessTokenMinutes);
        var token = _handler.CreateToken(
            new SecurityTokenDescriptor
            {
                Issuer = jwt.Issuer,
                Audience = jwt.Audience,
                IssuedAt = issuedAt.UtcDateTime,
                NotBefore = issuedAt.UtcDateTime,
                Expires = expiresAt.UtcDateTime,
                Subject = new ClaimsIdentity(
                    [
                        new Claim(AuthClaims.UserId, user.Id.ToString()),
                        new Claim(AuthClaims.Email, user.Email),
                        new Claim(AuthClaims.Role, user.Role.ToString()),
                    ]
                ),
                SigningCredentials = new SigningCredentials(
                    jwt.CreateSigningKey(),
                    SecurityAlgorithms.HmacSha256
                ),
            }
        );
        return (token, expiresAt);
    }
}
