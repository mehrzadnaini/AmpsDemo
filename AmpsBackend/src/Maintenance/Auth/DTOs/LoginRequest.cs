using System.ComponentModel.DataAnnotations;

namespace Maintenance.Auth.DTOs;

public sealed record LoginRequest(
    [Required, EmailAddress, StringLength(254)] string Email,
    [Required, StringLength(100)] string Password
);
