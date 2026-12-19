using Maintenance.Auth;
using Maintenance.Auth.Services;
using Maintenance.Users.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Maintenance.Tests.Auth;

public class TokenServiceTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.UtcNow;

    private static readonly JwtOptions Jwt = new()
    {
        Issuer = "amps-api",
        Audience = "amps-mobile",
        SigningKey = new string('k', 40),
        AccessTokenMinutes = 60,
    };

    private static readonly User Technician = new()
    {
        Id = 7,
        Name = "Ana",
        Email = "ana@example.com",
        PasswordHash = "hash",
        Role = UserRole.Technician,
    };

    private static (string Token, DateTimeOffset ExpiresAt) CreateToken(
        JwtOptions? options = null,
        DateTimeOffset? at = null
    ) => new TokenService(Options.Create(options ?? Jwt), new FakeTimeProvider(at ?? Now)).Create(Technician);

    private static TokenValidationParameters ValidationFor(JwtOptions options) =>
        new()
        {
            ValidIssuer = options.Issuer,
            ValidAudience = options.Audience,
            IssuerSigningKey = options.CreateSigningKey(),
            ClockSkew = TimeSpan.Zero,
            RoleClaimType = AuthClaims.Role,
            NameClaimType = AuthClaims.UserId,
        };

    private static Task<TokenValidationResult> ValidateAsync(string token, JwtOptions options) =>
        new JsonWebTokenHandler().ValidateTokenAsync(token, ValidationFor(options));

    [Fact]
    public async Task Token_validates_with_the_same_options()
    {
        var (token, _) = CreateToken();

        var result = await ValidateAsync(token, Jwt);

        Assert.True(result.IsValid);
    }

    [Fact]
    public async Task Token_carries_user_id_email_and_role()
    {
        var (token, _) = CreateToken();

        var identity = (await ValidateAsync(token, Jwt)).ClaimsIdentity;

        Assert.Equal("7", identity.FindFirst(AuthClaims.UserId)?.Value);
        Assert.Equal("ana@example.com", identity.FindFirst(AuthClaims.Email)?.Value);
        Assert.Equal("Technician", identity.FindFirst(AuthClaims.Role)?.Value);
    }

    [Fact]
    public async Task Token_signed_with_another_key_is_rejected()
    {
        var (token, _) = CreateToken();
        var otherKey = new JwtOptions
        {
            Issuer = Jwt.Issuer,
            Audience = Jwt.Audience,
            SigningKey = new string('x', 40),
        };

        var result = await ValidateAsync(token, otherKey);

        Assert.False(result.IsValid);
    }

    [Fact]
    public async Task Token_for_another_audience_is_rejected()
    {
        var (token, _) = CreateToken();
        var otherAudience = new JwtOptions
        {
            Issuer = Jwt.Issuer,
            Audience = "someone-else",
            SigningKey = Jwt.SigningKey,
        };

        var result = await ValidateAsync(token, otherAudience);

        Assert.False(result.IsValid);
    }

    [Fact]
    public void Expiry_is_the_configured_lifetime_after_issue()
    {
        var (_, expiresAt) = CreateToken();

        Assert.Equal(Now.AddMinutes(60), expiresAt);
    }

    [Fact]
    public async Task Expired_token_is_rejected()
    {
        var (token, _) = CreateToken(at: Now.AddHours(-2));

        var result = await ValidateAsync(token, Jwt);

        Assert.False(result.IsValid);
        Assert.IsType<SecurityTokenExpiredException>(result.Exception);
    }
}
