using Maintenance.Common;
using Maintenance.Data;
using Maintenance.Devices.Models;
using Maintenance.Issues.DTOs;
using Maintenance.Issues.Models;
using Maintenance.Users.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Issues.Services;

public class IssueService : IIssueService
{
    private readonly AppDbContext _context;
    private readonly TimeProvider _clock;

    public IssueService(AppDbContext context, TimeProvider clock)
    {
        _context = context;
        _clock = clock;
    }

    public async Task<IssueResponse> CreateAsync(
        CreateIssueRequest request,
        int userId,
        CancellationToken ct
    )
    {
        /* [Todo]
        - Add More validations
            1- Station is Active
            2- Device is Active
            3- Add Service Level Privileges
                3.1- Who can add a Issue for a:
                    - Station
                    - Device
                    ....
        - Add Solution for auto-detect issues
                
        */

        User reporter =
            await _context.Users.SingleOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw new ApiException(StatusCodes.Status401Unauthorized, ErrorCodes.UserNotFound);
        Device? device =
            await _context
                .Devices.Include(d => d.Station)
                .FirstOrDefaultAsync(d => d.Id == request.DeviceId && d.IsActive, ct)
            ?? throw new ApiException(
                StatusCodes.Status400BadRequest,
                IssueErrorCodes.InvalidDevice,
                nameof(request.DeviceId)
            );
        if (!device.Station!.IsActive)
        {
            throw new ApiException(
                StatusCodes.Status400BadRequest,
                IssueErrorCodes.InactiveStation,
                nameof(request.DeviceId)
            );
        }

        Issue issue = new Issue
        {
            Title = request.Title.Trim(),
            Description = TrimToNull(request.Description),
            Category = request.Category,
            Source = request.Source,
            Status = IssueStatus.Open,
            Severity = request.Severity,
            DeviceId = request.DeviceId,
            ReportedById = userId,
        };
        issue.History.Add(
            new IssueHistory
            {
                IssueId = issue.Id,
                Type = IssueHistoryType.Created,
                ToStatus = IssueStatus.Open,
                ChangedById = userId,
                OccurredAt = _clock.GetUtcNow(),
            }
        );
        _context.Issues.Add(issue);
        await _context.SaveChangesAsync(ct);
        return new IssueResponse(
            issue.Id,
            issue.Title,
            issue.Category,
            issue.Source,
            issue.Status,
            issue.Severity,
            Station: new IssueStationResponse(
                device.Station!.Id,
                device.Station.Code,
                device.Station.Name,
                device.Station.City
            ),
            Device: new IssueDeviceResponse(device.Id, device.SerialNumber, device.Model),
            AssignedTo: null,
            issue.CreatedAt,
            issue.UpdatedAt,
            issue.ResolvedAt,
            issue.Version
        );
    }

    private static string? TrimToNull(string? text) =>
        string.IsNullOrWhiteSpace(text) ? null : text.Trim();
};
