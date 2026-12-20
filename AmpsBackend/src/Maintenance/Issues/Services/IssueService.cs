using System.Linq.Expressions;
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
    private const int DefaultPageSize = 25;

    public IssueService(AppDbContext context, TimeProvider clock)
    {
        _context = context;
        _clock = clock;
    }

    public async Task<IssueResponse> CreateAsync(
        int userId,
        CreateIssueRequest request,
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

    public async Task<IssuePageResponse> GetIssueListAsync(GetListQueryFilters filters, CancellationToken ct)
    {
        var direction = filters.Direction ?? IssueListDirection.Older;
        if (direction == IssueListDirection.Newer && filters.Cursor is null)
        {
            throw new ApiException(
                StatusCodes.Status400BadRequest,
                IssueErrorCodes.CursorRequired,
                nameof(filters.Cursor)
            );
        }

        var query = ApplyFilters(_context.Issues.AsNoTracking(), filters);
        var limit = filters.Limit ?? DefaultPageSize;

        // UUIDv7 ids are ordered by creation time, so the id alone is the keyset cursor (index: the primary key).
        if (direction == IssueListDirection.Newer)
        {
            var cursor = filters.Cursor!.Value;
            // Ascending, so Take returns the issues right after the cursor rather than the newest ones far above it.
            var newer = await query
                .Where(i => i.Id.CompareTo(cursor) > 0)
                .OrderBy(i => i.Id)
                .Take(limit + 1)
                .Select(ToResponse)
                .ToListAsync(ct);
            var newerItems = newer.Take(limit).Reverse().ToList();
            return new IssuePageResponse(
                newerItems,
                NextCursor: newerItems.FirstOrDefault()?.Id ?? cursor,
                HasMore: newer.Count > limit
            );
        }

        if (filters.Cursor is { } olderThan)
        {
            query = query.Where(i => i.Id.CompareTo(olderThan) < 0);
        }

        var rows = await query.OrderByDescending(i => i.Id).Take(limit + 1).Select(ToResponse).ToListAsync(ct);
        var items = rows.Take(limit).ToList();
        return new IssuePageResponse(items, NextCursor: items.LastOrDefault()?.Id, HasMore: rows.Count > limit);
    }

    private static IQueryable<Issue> ApplyFilters(IQueryable<Issue> query, GetListQueryFilters filters)
    {
        if (filters.Category is { } category)
        {
            query = query.Where(i => i.Category == category);
        }
        if (filters.Severity is { } severity)
        {
            query = query.Where(i => i.Severity == severity);
        }
        if (filters.Source is { } source)
        {
            query = query.Where(i => i.Source == source);
        }
        if (filters.Status is { } status)
        {
            query = query.Where(i => i.Status == status);
        }
        if (filters.City is { } city)
        {
            query = query.Where(i => i.Device!.Station!.City == city);
        }
        if (filters.StationId is { } stationId)
        {
            query = query.Where(i => i.Device!.StationId == stationId);
        }
        if (filters.DeviceId is { } deviceId)
        {
            query = query.Where(i => i.DeviceId == deviceId);
        }
        if (!string.IsNullOrWhiteSpace(filters.Search))
        {
            var pattern = $"%{filters.Search.Trim()}%";
            query = query.Where(i =>
                EF.Functions.ILike(i.Title, pattern)
                || (i.Description != null && EF.Functions.ILike(i.Description, pattern))
            );
        }
        return query;
    }

    // An expression, not a method, so EF translates it into the SQL select with the joins it needs.
    private static readonly Expression<Func<Issue, IssueResponse>> ToResponse = i => new IssueResponse(
        i.Id,
        i.Title,
        i.Category,
        i.Source,
        i.Status,
        i.Severity,
        new IssueStationResponse(i.Device!.Station!.Id, i.Device.Station.Code, i.Device.Station.Name, i.Device.Station.City),
        new IssueDeviceResponse(i.Device.Id, i.Device.SerialNumber, i.Device.Model),
        i.AssignedTo == null ? null : new IssueUserResponse(i.AssignedTo.Id, i.AssignedTo.Name),
        i.CreatedAt,
        i.UpdatedAt,
        i.ResolvedAt,
        i.Version
    );

    private static string? TrimToNull(string? text) =>
        string.IsNullOrWhiteSpace(text) ? null : text.Trim();
};
