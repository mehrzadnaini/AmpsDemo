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
        var issue = await service.CreateAsync(request, User.GetUserId(), ct);
        return Created($"/api/v1/issues/{issue.Id}", issue);
    }
}
