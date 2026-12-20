using System.ComponentModel.DataAnnotations;

namespace Maintenance.Common;

// MinLength counts surrounding spaces, so "  a  " would pass a minimum of 2; this checks the text that gets saved.
public sealed class MinTrimmedLengthAttribute(int length) : ValidationAttribute
{
    public int Length { get; } = length;

    protected override ValidationResult? IsValid(object? value, ValidationContext context) =>
        value is string text && text.Trim().Length < Length
            ? new ValidationResult(
                $"{context.DisplayName} must be at least {Length} characters.",
                [context.MemberName ?? context.DisplayName]
            )
            : ValidationResult.Success;
}
