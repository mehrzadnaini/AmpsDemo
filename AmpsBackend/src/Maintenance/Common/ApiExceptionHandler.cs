using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Common;

public sealed class ApiExceptionHandler(IProblemDetailsService problemDetails) : IExceptionHandler
{
    public ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct) =>
        exception switch
        {
            ApiException e => WriteAsync(context, e, e.StatusCode, e.Code, e.Field),
            // xmin changed since the client read the row: someone else saved first.
            DbUpdateConcurrencyException => WriteAsync(
                context,
                exception,
                StatusCodes.Status409Conflict,
                ErrorCodes.ConcurrencyConflict,
                field: null
            ),
            _ => ValueTask.FromResult(false),
        };

    private async ValueTask<bool> WriteAsync(
        HttpContext context,
        Exception exception,
        int statusCode,
        string code,
        string? field
    )
    {
        // A field error uses the same "errors" shape as attribute validation, so the app reads both the same way.
        var problem = field is null
            ? new ProblemDetails()
            : new ValidationProblemDetails(new Dictionary<string, string[]> { [field] = [code] });
        problem.Status = statusCode;
        problem.Title = code;
        problem.Extensions["code"] = code;

        context.Response.StatusCode = statusCode;
        return await problemDetails.TryWriteAsync(
            new ProblemDetailsContext { HttpContext = context, ProblemDetails = problem, Exception = exception }
        );
    }
}
