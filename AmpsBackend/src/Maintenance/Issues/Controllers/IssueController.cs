using Maintenance.Auth;
using Maintenance.Issues.DTOs;
using Maintenance.Issues.Services;
using Microsoft.AspNetCore.Mvc;

namespace Maintenance.Issues.Controllers;

[ApiController]
[Route("issues")]
public sealed class IssueController(IIssueService service) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType<IssueResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<IssueResponse>> CreateIssue(
        CreateIssueRequest request,
        CancellationToken ct
    )
    {
        var issue = await service.CreateAsync(User.GetUserId(), request, ct);
        return Created($"/api/v1/issues/{issue.Id}", issue);
    }

    [HttpGet]
    [ProducesResponseType<IssuePageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<IssuePageResponse>> GetIssues(
        [FromQuery] GetListQueryFilters filters,
        CancellationToken ct
    ) => await service.GetIssueListAsync(User.GetUserId(), User.GetUserRole(), filters, ct);

    [HttpGet("{id:guid}")]
    [ProducesResponseType<IssueDetailsResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<IssueDetailsResponse>> GetIssue(Guid id, CancellationToken ct) =>
        await service.GetByIdAsync(User.GetUserId(), User.GetUserRole(), id, ct);

    [HttpPut("{id:guid}")]
    [ProducesResponseType<IssueDetailsResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<IssueDetailsResponse>> UpdateIssue(
        Guid id,
        UpdateIssueRequest request,
        CancellationToken ct
    ) => await service.UpdateAsync(User.GetUserId(), User.GetUserRole(), id, request, ct);

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteIssue(Guid id, [FromBody] DeleteIssueRequest request, CancellationToken ct)
    {
        await service.DeleteAsync(User.GetUserId(), User.GetUserRole(), id, request, ct);
        return NoContent();
    }
}
