namespace Maintenance.Common;

// Thrown by services for an expected failure; ApiExceptionHandler turns it into a ProblemDetails response.
// Code is a stable key from ErrorCodes or a feature's *ErrorCodes class, which the app translates.
public sealed class ApiException(int statusCode, string code, string? field = null) : Exception(code)
{
    public int StatusCode { get; } = statusCode;
    public string Code { get; } = code;
    public string? Field { get; } = field;
}
