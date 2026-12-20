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

    public async Task<IssuePageResponse> GetIssueListAsync(
        int userId,
        UserRole role,
        GetListQueryFilters filters,
        CancellationToken ct
    )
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

        var query = ApplyFilters(VisibleTo(_context.Issues.AsNoTracking(), userId, role), filters, userId);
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

    public async Task<IssueDetailsResponse> GetByIdAsync(int userId, UserRole role, Guid id, CancellationToken ct)
    {
        if (!await VisibleTo(_context.Issues, userId, role).AnyAsync(i => i.Id == id, ct))
        {
            throw new ApiException(StatusCodes.Status404NotFound, IssueErrorCodes.IssueNotFound);
        }
        return await LoadDetailsAsync(id, ct);
    }

    private async Task<IssueDetailsResponse> LoadDetailsAsync(Guid id, CancellationToken ct)
    {
        var issues = _context.Issues.AsNoTracking().Where(i => i.Id == id);
        var issue =
            await issues.Select(ToResponse).SingleOrDefaultAsync(ct)
            ?? throw new ApiException(StatusCodes.Status404NotFound, IssueErrorCodes.IssueNotFound);
        var details = await issues
            .Select(i => new
            {
                i.Description,
                i.ResolutionNote,
                ReportedBy = i.ReportedBy == null ? null : new IssueUserResponse(i.ReportedBy.Id, i.ReportedBy.Name),
            })
            .SingleAsync(ct);
        var history = await _context
            .IssueHistory.AsNoTracking()
            .Where(h => h.IssueId == id)
            .OrderBy(h => h.OccurredAt)
            .ThenBy(h => h.Id)
            .Select(h => new
            {
                h.Id,
                h.Type,
                h.FromStatus,
                h.ToStatus,
                h.Changes,
                h.Note,
                ChangedBy = h.ChangedBy == null ? null : new IssueUserResponse(h.ChangedBy.Id, h.ChangedBy.Name),
                h.OccurredAt,
            })
            .ToListAsync(ct);

        return new IssueDetailsResponse(
            issue,
            details.Description,
            details.ReportedBy,
            details.ResolutionNote,
            history
                .Select(h => new IssueHistoryResponse(
                    h.Id,
                    h.Type,
                    h.FromStatus,
                    h.ToStatus,
                    h.Changes.Select(c => new IssueFieldChangeResponse(c.Field, c.OldValue, c.NewValue)).ToList(),
                    h.Note,
                    h.ChangedBy,
                    h.OccurredAt
                ))
                .ToList()
        );
    }

    public async Task<IssueDetailsResponse> UpdateAsync(
        int userId,
        UserRole role,
        Guid id,
        UpdateIssueRequest request,
        CancellationToken ct
    )
    {
        Issue issue =
            await VisibleTo(_context.Issues, userId, role).SingleOrDefaultAsync(i => i.Id == id, ct)
            ?? throw new ApiException(StatusCodes.Status404NotFound, IssueErrorCodes.IssueNotFound);
        // Today every visible issue is editable too; checked on its own so a wider view never widens who may edit.
        if (role != UserRole.Admin && issue.ReportedById != userId && issue.AssignedToId != userId)
        {
            throw new ApiException(StatusCodes.Status403Forbidden, IssueErrorCodes.EditForbidden);
        }
        // The version the client last saw: saving compares it with the row's, so an edit based on stale data gets a 409.
        _context.Entry(issue).Property(i => i.Version).OriginalValue = request.Version;

        if (
            request.AssignedToId is { } assigneeId
            && assigneeId != issue.AssignedToId
            && !await _context.Users.AnyAsync(u => u.Id == assigneeId, ct)
        )
        {
            throw new ApiException(
                StatusCodes.Status400BadRequest,
                IssueErrorCodes.InvalidAssignee,
                nameof(request.AssignedToId)
            );
        }

        var now = _clock.GetUtcNow();
        var title = request.Title.Trim();
        var description = TrimToNull(request.Description);
        var resolutionNote = TrimToNull(request.ResolutionNote);

        List<IssueFieldChange> changes = [];
        void Track(string field, string? oldValue, string? newValue)
        {
            if (oldValue != newValue)
            {
                changes.Add(new IssueFieldChange { Field = field, OldValue = oldValue, NewValue = newValue });
            }
        }
        Track(nameof(Issue.Title), issue.Title, title);
        Track(nameof(Issue.Description), issue.Description, description);
        Track(nameof(Issue.Category), issue.Category.ToString(), request.Category.ToString());
        Track(nameof(Issue.Severity), issue.Severity.ToString(), request.Severity.ToString());
        Track(nameof(Issue.ResolutionNote), issue.ResolutionNote, resolutionNote);

        if (changes.Count > 0)
        {
            AddHistory(issue, userId, now, IssueHistoryType.Updated, changes: changes);
        }
        if (request.Status != issue.Status)
        {
            AddHistory(issue, userId, now, IssueHistoryType.StatusChanged, fromStatus: issue.Status, toStatus: request.Status);
        }
        if (request.AssignedToId != issue.AssignedToId)
        {
            AddHistory(
                issue,
                userId,
                now,
                IssueHistoryType.Assigned,
                changes:
                [
                    new IssueFieldChange
                    {
                        Field = nameof(Issue.AssignedToId),
                        OldValue = issue.AssignedToId?.ToString(),
                        NewValue = request.AssignedToId?.ToString(),
                    },
                ]
            );
        }

        // Kept while it stays resolved, so re-saving a resolved issue doesn't move its resolution time.
        issue.ResolvedAt = request.Status != IssueStatus.Resolved ? null : issue.ResolvedAt ?? now;
        issue.Title = title;
        issue.Description = description;
        issue.Category = request.Category;
        issue.Severity = request.Severity;
        issue.Status = request.Status;
        issue.AssignedToId = request.AssignedToId;
        issue.ResolutionNote = resolutionNote;

        await _context.SaveChangesAsync(ct);
        // Not GetByIdAsync: a technician who just assigned the issue to someone else may no longer see it.
        return await LoadDetailsAsync(id, ct);
    }

    public async Task DeleteAsync(
        int userId,
        UserRole role,
        Guid id,
        DeleteIssueRequest request,
        CancellationToken ct
    )
    {
        var note = TrimToNull(request.Note);
        // "Other" says nothing on its own, so it needs the note to explain it.
        if (request.Reason == IssueDeleteReason.Other && note is null)
        {
            throw new ApiException(
                StatusCodes.Status400BadRequest,
                IssueErrorCodes.DeleteNoteRequired,
                nameof(request.Note)
            );
        }

        Issue issue =
            await VisibleTo(_context.Issues, userId, role).SingleOrDefaultAsync(i => i.Id == id, ct)
            ?? throw new ApiException(StatusCodes.Status404NotFound, IssueErrorCodes.IssueNotFound);
        // Issues raised by monitoring have no reporter, so only an admin can delete those.
        if (role != UserRole.Admin && issue.ReportedById != userId)
        {
            throw new ApiException(StatusCodes.Status403Forbidden, IssueErrorCodes.DeleteForbidden);
        }

        var now = _clock.GetUtcNow();
        issue.DeletedAt = now;
        issue.DeletedById = userId;
        issue.DeleteReason = request.Reason;
        issue.DeleteNote = note;
        AddHistory(
            issue,
            userId,
            now,
            IssueHistoryType.Deleted,
            changes:
            [
                new IssueFieldChange
                {
                    Field = nameof(Issue.DeleteReason),
                    OldValue = null,
                    NewValue = request.Reason.ToString(),
                },
            ],
            note: note
        );
        await _context.SaveChangesAsync(ct);
    }

    private static void AddHistory(
        Issue issue,
        int userId,
        DateTimeOffset now,
        IssueHistoryType type,
        IssueStatus? fromStatus = null,
        IssueStatus? toStatus = null,
        List<IssueFieldChange>? changes = null,
        string? note = null
    ) =>
        issue.History.Add(
            new IssueHistory
            {
                IssueId = issue.Id,
                Type = type,
                FromStatus = fromStatus,
                ToStatus = toStatus,
                Changes = changes ?? [],
                Note = note,
                ChangedById = userId,
                OccurredAt = now,
            }
        );

    // A technician sees only the issues they reported or are assigned to; an admin sees all of them.
    // Hidden issues answer 404, as if they didn't exist, so their ids reveal nothing.
    private static IQueryable<Issue> VisibleTo(IQueryable<Issue> issues, int userId, UserRole role) =>
        role == UserRole.Admin ? issues : issues.Where(i => i.ReportedById == userId || i.AssignedToId == userId);

    private static IQueryable<Issue> ApplyFilters(IQueryable<Issue> query, GetListQueryFilters filters, int userId)
    {
        if (filters.Scope == IssueListScope.Assigned)
        {
            query = query.Where(i => i.AssignedToId == userId);
        }
        if (filters.Scope == IssueListScope.Reported)
        {
            query = query.Where(i => i.ReportedById == userId);
        }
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
