using Maintenance.Common;
using Maintenance.Data;
using Maintenance.Devices.Models;
using Maintenance.Issues;
using Maintenance.Issues.DTOs;
using Maintenance.Issues.Models;
using Maintenance.Issues.Services;
using Maintenance.Users.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Tests.Issues;

[Collection(PostgresCollection.Name)]
public sealed class IssueServiceTests(PostgresFixture database) : IAsyncLifetime
{
    private readonly FakeTimeProvider _clock = new(new DateTimeOffset(2026, 12, 20, 8, 0, 0, TimeSpan.Zero));
    private int _deviceId;
    private int _inactiveDeviceId;
    private int _technicianId;
    private int _otherTechnicianId;
    private int _adminId;

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await using var context = NewContext();
        await context.Database.ExecuteSqlRawAsync(
            "TRUNCATE issue_history, issues, devices, stations, users RESTART IDENTITY CASCADE",
            Ct
        );

        var station = new Station
        {
            Code = "STO-001",
            Name = "T-Centralen",
            City = City.Stockholm,
            Latitude = 59.33,
            Longitude = 18.06,
        };
        context.Stations.Add(station);
        await context.SaveChangesAsync(Ct);

        var device = new Device { StationId = station.Id, Model = DeviceModel.Aura2, SerialNumber = "A2-100001" };
        var inactiveDevice = new Device
        {
            StationId = station.Id,
            Model = DeviceModel.Luna,
            SerialNumber = "LU-100002",
            IsActive = false,
        };
        var technician = NewUser("Technician 1", UserRole.Technician);
        var otherTechnician = NewUser("Technician 2", UserRole.Technician);
        var admin = NewUser("Admin 1", UserRole.Admin);
        context.AddRange(device, inactiveDevice, technician, otherTechnician, admin);
        await context.SaveChangesAsync(Ct);

        (_deviceId, _inactiveDeviceId) = (device.Id, inactiveDevice.Id);
        (_technicianId, _otherTechnicianId, _adminId) = (technician.Id, otherTechnician.Id, admin.Id);
    }

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact]
    public async Task Create_records_the_reporter_an_open_status_and_a_Created_entry()
    {
        var created = await CreateAsync(_technicianId, "  Cable cut  ");

        var details = await GetAsync(_adminId, UserRole.Admin, created.Id);
        Assert.Equal("Cable cut", details.Issue.Title);
        Assert.Equal(IssueStatus.Open, details.Issue.Status);
        Assert.Equal(_technicianId, details.ReportedBy?.Id);
        var entry = Assert.Single(details.History);
        Assert.Equal(IssueHistoryType.Created, entry.Type);
        Assert.Equal(_technicianId, entry.ChangedBy?.Id);
    }

    [Fact]
    public async Task Create_rejects_an_inactive_device()
    {
        var error = await Assert.ThrowsAsync<ApiException>(() =>
            WithService(s => s.CreateAsync(_technicianId, NewIssue("Broken screen", _inactiveDeviceId), Ct))
        );

        Assert.Equal(StatusCodes.Status400BadRequest, error.StatusCode);
        Assert.Equal(IssueErrorCodes.InvalidDevice, error.Code);
    }

    [Fact]
    public async Task A_technician_lists_only_the_issues_they_reported_or_are_assigned_to()
    {
        var reported = await CreateAsync(_technicianId, "Reported by me");
        var assigned = await CreateAsync(_otherTechnicianId, "Assigned to me");
        await AssignAsync(assigned.Id, _technicianId);
        await CreateAsync(_otherTechnicianId, "Someone else's");

        var page = await ListAsync(_technicianId, UserRole.Technician);

        Assert.Equal([assigned.Id, reported.Id], page.Items.Select(i => i.Id));
    }

    [Theory]
    [InlineData(UserRole.Technician)]
    [InlineData(UserRole.Admin)]
    public async Task The_scope_narrows_the_list_to_issues_assigned_to_or_reported_by_the_user(UserRole role)
    {
        var userId = role == UserRole.Admin ? _adminId : _technicianId;
        var reported = await CreateAsync(userId, "Reported by me");
        var assigned = await CreateAsync(_otherTechnicianId, "Assigned to me");
        await AssignAsync(assigned.Id, userId);
        await CreateAsync(_otherTechnicianId, "Someone else's");

        var assignedPage = await ListAsync(userId, role, Filters(scope: IssueListScope.Assigned));
        var reportedPage = await ListAsync(userId, role, Filters(scope: IssueListScope.Reported));

        Assert.Equal([assigned.Id], assignedPage.Items.Select(i => i.Id));
        Assert.Equal([reported.Id], reportedPage.Items.Select(i => i.Id));
    }

    [Fact]
    public async Task An_admin_lists_every_issue()
    {
        await CreateAsync(_technicianId, "First");
        await CreateAsync(_otherTechnicianId, "Second");

        var page = await ListAsync(_adminId, UserRole.Admin);

        Assert.Equal(2, page.Items.Count);
    }

    [Fact]
    public async Task A_technician_gets_not_found_for_an_issue_they_cannot_see()
    {
        var hidden = await CreateAsync(_otherTechnicianId, "Someone else's");
        var details = await GetAsync(_adminId, UserRole.Admin, hidden.Id);

        await AssertNotFound(() => GetAsync(_technicianId, UserRole.Technician, hidden.Id));
        await AssertNotFound(() =>
            WithService(s => s.UpdateAsync(_technicianId, UserRole.Technician, hidden.Id, EditOf(details), Ct))
        );
        await AssertNotFound(() =>
            WithService(s =>
                s.DeleteAsync(_technicianId, UserRole.Technician, hidden.Id, new(IssueDeleteReason.Duplicate, null), Ct)
            )
        );
    }

    [Fact]
    public async Task An_assignee_can_update_the_issue_but_not_delete_it()
    {
        var issue = await CreateAsync(_otherTechnicianId, "Assigned to me");
        await AssignAsync(issue.Id, _technicianId);
        var details = await GetAsync(_technicianId, UserRole.Technician, issue.Id);

        var saved = await WithService(s =>
            s.UpdateAsync(
                _technicianId,
                UserRole.Technician,
                issue.Id,
                EditOf(details) with { Status = IssueStatus.InProgress },
                Ct
            )
        );
        var error = await Assert.ThrowsAsync<ApiException>(() =>
            WithService(s =>
                s.DeleteAsync(_technicianId, UserRole.Technician, issue.Id, new(IssueDeleteReason.Duplicate, null), Ct)
            )
        );

        Assert.Equal(IssueStatus.InProgress, saved.Issue.Status);
        Assert.Equal(StatusCodes.Status403Forbidden, error.StatusCode);
        Assert.Equal(IssueErrorCodes.DeleteForbidden, error.Code);
    }

    [Fact]
    public async Task Update_records_the_changes_and_sets_the_resolution_time()
    {
        var issue = await CreateAsync(_technicianId, "Cable cut");
        var details = await GetAsync(_technicianId, UserRole.Technician, issue.Id);
        _clock.Advance(TimeSpan.FromHours(1));

        var saved = await WithService(s =>
            s.UpdateAsync(
                _technicianId,
                UserRole.Technician,
                issue.Id,
                EditOf(details) with
                {
                    Severity = IssueSeverity.Critical,
                    Status = IssueStatus.Resolved,
                    ResolutionNote = " Replaced the cable ",
                },
                Ct
            )
        );

        Assert.Equal(_clock.Now, saved.Issue.ResolvedAt);
        Assert.Equal("Replaced the cable", saved.ResolutionNote);
        Assert.Equal(
            [IssueHistoryType.Created, IssueHistoryType.Updated, IssueHistoryType.StatusChanged],
            saved.History.Select(h => h.Type)
        );
        Assert.Equal(
            ["Severity", "ResolutionNote"],
            saved.History[1].Changes.Select(c => c.Field)
        );
    }

    [Fact]
    public async Task Update_with_a_stale_version_is_a_conflict()
    {
        var issue = await CreateAsync(_technicianId, "Cable cut");
        var stale = EditOf(await GetAsync(_technicianId, UserRole.Technician, issue.Id));
        await WithService(s =>
            s.UpdateAsync(_technicianId, UserRole.Technician, issue.Id, stale with { Title = "First save" }, Ct)
        );

        await Assert.ThrowsAsync<DbUpdateConcurrencyException>(() =>
            WithService(s =>
                s.UpdateAsync(_technicianId, UserRole.Technician, issue.Id, stale with { Title = "Second save" }, Ct)
            )
        );
    }

    [Fact]
    public async Task Update_rejects_an_unknown_assignee()
    {
        var issue = await CreateAsync(_technicianId, "Cable cut");
        var details = await GetAsync(_technicianId, UserRole.Technician, issue.Id);

        var error = await Assert.ThrowsAsync<ApiException>(() =>
            WithService(s =>
                s.UpdateAsync(
                    _technicianId,
                    UserRole.Technician,
                    issue.Id,
                    EditOf(details) with { AssignedToId = 9999 },
                    Ct
                )
            )
        );

        Assert.Equal(IssueErrorCodes.InvalidAssignee, error.Code);
    }

    [Fact]
    public async Task Assigning_an_issue_away_still_returns_the_saved_issue()
    {
        var issue = await CreateAsync(_otherTechnicianId, "Assigned to me");
        await AssignAsync(issue.Id, _technicianId);
        var details = await GetAsync(_technicianId, UserRole.Technician, issue.Id);

        var saved = await WithService(s =>
            s.UpdateAsync(
                _technicianId,
                UserRole.Technician,
                issue.Id,
                EditOf(details) with { AssignedToId = _adminId },
                Ct
            )
        );

        Assert.Equal(_adminId, saved.Issue.AssignedTo?.Id);
        await AssertNotFound(() => GetAsync(_technicianId, UserRole.Technician, issue.Id));
    }

    [Fact]
    public async Task Delete_hides_the_issue_and_records_the_reason()
    {
        var issue = await CreateAsync(_technicianId, "Logged twice");

        await WithService(s =>
            s.DeleteAsync(
                _technicianId,
                UserRole.Technician,
                issue.Id,
                new(IssueDeleteReason.Duplicate, " Same as the morning one "),
                Ct
            )
        );

        Assert.Empty((await ListAsync(_adminId, UserRole.Admin)).Items);
        await AssertNotFound(() => GetAsync(_adminId, UserRole.Admin, issue.Id));
        await using var context = NewContext();
        var stored = await context.Issues.IgnoreQueryFilters().SingleAsync(i => i.Id == issue.Id, Ct);
        Assert.Equal(_technicianId, stored.DeletedById);
        Assert.Equal(IssueDeleteReason.Duplicate, stored.DeleteReason);
        Assert.Equal("Same as the morning one", stored.DeleteNote);
        var deleted = await context
            .IssueHistory.IgnoreQueryFilters()
            .SingleAsync(h => h.IssueId == issue.Id && h.Type == IssueHistoryType.Deleted, Ct);
        Assert.Equal("Same as the morning one", deleted.Note);
    }

    [Fact]
    public async Task Delete_with_Other_needs_a_note()
    {
        var issue = await CreateAsync(_technicianId, "Cable cut");

        var error = await Assert.ThrowsAsync<ApiException>(() =>
            WithService(s =>
                s.DeleteAsync(_technicianId, UserRole.Technician, issue.Id, new(IssueDeleteReason.Other, "  "), Ct)
            )
        );

        Assert.Equal(IssueErrorCodes.DeleteNoteRequired, error.Code);
        Assert.Equal("Note", error.Field);
    }

    [Fact]
    public async Task An_admin_can_delete_anyone_s_issue()
    {
        var issue = await CreateAsync(_technicianId, "Cable cut");

        await WithService(s =>
            s.DeleteAsync(_adminId, UserRole.Admin, issue.Id, new(IssueDeleteReason.TestEntry, null), Ct)
        );

        Assert.Empty((await ListAsync(_adminId, UserRole.Admin)).Items);
    }

    [Fact]
    public async Task The_list_filters_by_status_and_search_and_pages_newest_first()
    {
        var older = await CreateAsync(_technicianId, "Cable cut at bay 1");
        var newer = await CreateAsync(_technicianId, "Cable cut at bay 2");
        await CreateAsync(_technicianId, "Screen flickers");

        var first = await ListAsync(_technicianId, UserRole.Technician, Filters(search: "cable", limit: 1));
        var second = await ListAsync(
            _technicianId,
            UserRole.Technician,
            Filters(search: "cable", limit: 1, cursor: first.NextCursor)
        );
        var resolved = await ListAsync(_technicianId, UserRole.Technician, Filters(status: IssueStatus.Resolved));

        Assert.Equal([newer.Id], first.Items.Select(i => i.Id));
        Assert.True(first.HasMore);
        Assert.Equal([older.Id], second.Items.Select(i => i.Id));
        Assert.False(second.HasMore);
        Assert.Empty(resolved.Items);
    }

    private AppDbContext NewContext() => new(database.Options, _clock);

    private async Task<T> WithService<T>(Func<IssueService, Task<T>> act)
    {
        await using var context = NewContext();
        return await act(new IssueService(context, _clock));
    }

    private async Task WithService(Func<IssueService, Task> act)
    {
        await using var context = NewContext();
        await act(new IssueService(context, _clock));
    }

    private async Task<IssueResponse> CreateAsync(int reporterId, string title)
    {
        // Ids are UUIDv7, so a later creation time keeps the list order predictable.
        _clock.Advance(TimeSpan.FromMinutes(1));
        return await WithService(s => s.CreateAsync(reporterId, NewIssue(title, _deviceId), Ct));
    }

    private async Task AssignAsync(Guid issueId, int assigneeId)
    {
        var details = await GetAsync(_adminId, UserRole.Admin, issueId);
        await WithService(s =>
            s.UpdateAsync(_adminId, UserRole.Admin, issueId, EditOf(details) with { AssignedToId = assigneeId }, Ct)
        );
    }

    private Task<IssueDetailsResponse> GetAsync(int userId, UserRole role, Guid id) =>
        WithService(s => s.GetByIdAsync(userId, role, id, Ct));

    private Task<IssuePageResponse> ListAsync(int userId, UserRole role, GetListQueryFilters? filters = null) =>
        WithService(s => s.GetIssueListAsync(userId, role, filters ?? Filters(), Ct));

    private static async Task AssertNotFound(Func<Task> act)
    {
        var error = await Assert.ThrowsAsync<ApiException>(act);
        Assert.Equal(StatusCodes.Status404NotFound, error.StatusCode);
        Assert.Equal(IssueErrorCodes.IssueNotFound, error.Code);
    }

    private static CreateIssueRequest NewIssue(string title, int deviceId) =>
        new(title, null, IssueCategory.Cable, IssueSource.Inspection, IssueSeverity.High, deviceId);

    private static UpdateIssueRequest EditOf(IssueDetailsResponse details) =>
        new(
            details.Issue.Title,
            details.Description,
            details.Issue.Category,
            details.Issue.Severity,
            details.Issue.Status,
            details.Issue.AssignedTo?.Id,
            details.ResolutionNote,
            details.Issue.Version
        );

    private static GetListQueryFilters Filters(
        IssueListScope? scope = null,
        IssueStatus? status = null,
        string? search = null,
        int? limit = null,
        Guid? cursor = null
    ) => new(null, null, null, status, null, null, null, scope, search, cursor, null, limit);

    private static User NewUser(string name, UserRole role) =>
        new()
        {
            Name = name,
            Email = $"{name.Replace(" ", "").ToLowerInvariant()}@amps.test",
            PasswordHash = "hash",
            Role = role,
        };
}
