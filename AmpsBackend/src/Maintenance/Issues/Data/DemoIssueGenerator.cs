using Maintenance.Devices.Models;
using Maintenance.Issues.Models;

namespace Maintenance.Issues.Data;

internal sealed record SeededIssue(Issue Issue, DateTimeOffset CreatedAt, DateTimeOffset UpdatedAt);

// Builds one realistic issue at a time: an issue's status follows its age, and its history follows its status.
internal sealed class DemoIssueGenerator(
    Random random,
    DateTimeOffset now,
    IReadOnlyList<Device> devices,
    IReadOnlyList<int> technicianIds,
    IReadOnlyList<int> adminIds
)
{
    private static readonly TimeSpan MaxAge = TimeSpan.FromDays(180);
    private const double DeletedShareOfOpenOrCanceled = 0.04;

    // Not Other: it needs a note.
    private static readonly IssueDeleteReason[] SeededDeleteReasons =
    [
        IssueDeleteReason.Duplicate,
        IssueDeleteReason.WrongRecord,
        IssueDeleteReason.FalseAlarm,
        IssueDeleteReason.TestEntry,
    ];

    private static readonly (IssueSource, int)[] SourceWeights =
    [
        (IssueSource.Inspection, 35),
        (IssueSource.CustomerComplaint, 25),
        (IssueSource.AutoDetected, 20),
        (IssueSource.PeriodicTest, 12),
        (IssueSource.AnnualTest, 8),
    ];

    private static readonly (IssueCategory, int)[] CategoryWeights =
    [
        (IssueCategory.Connector, 22),
        (IssueCategory.Cable, 15),
        (IssueCategory.Electrical, 15),
        (IssueCategory.Connectivity, 14),
        (IssueCategory.Authorization, 8),
        (IssueCategory.Firmware, 8),
        (IssueCategory.PhysicalDamage, 13),
        (IssueCategory.Other, 5),
    ];

    // Monitoring can only notice faults the charger reports itself.
    private static readonly IssueCategory[] AutoDetectedCategories =
    [
        IssueCategory.Electrical,
        IssueCategory.Connectivity,
        IssueCategory.Firmware,
    ];

    private static readonly (IssueSeverity, int)[] SeverityWeights =
    [
        (IssueSeverity.Low, 25),
        (IssueSeverity.Medium, 40),
        (IssueSeverity.High, 25),
        (IssueSeverity.Critical, 10),
    ];

    private readonly Device[] _activeDevices = devices.Where(d => d.IsActive).ToArray();
    private readonly Device[] _inactiveDevices = devices.Where(d => !d.IsActive).ToArray();

    private DateTimeOffset _time;
    private Issue _issue = null!;

    public SeededIssue Next()
    {
        var source = Pick(SourceWeights);
        var category = source == IssueSource.AutoDetected ? Pick(AutoDetectedCategories) : Pick(CategoryWeights);
        var text = Pick(DemoIssueTexts.ByCategory[category]);
        // Squaring skews ages towards recent issues, as in a real backlog.
        var age = MaxAge * Math.Pow(random.NextDouble(), 2);
        var createdAt = now - age - TimeSpan.FromMinutes(30);
        var finalStatus = PickStatus(age);
        int? reporterId = source == IssueSource.AutoDetected ? null : Pick(technicianIds);

        _time = createdAt;
        _issue = new Issue
        {
            // Built from the backdated time, so id order (the list's sort) matches CreatedAt for demo data.
            Id = Guid.CreateVersion7(createdAt),
            Title = text.Title,
            Description = text.Description,
            Category = category,
            Source = source,
            Severity = Pick(SeverityWeights),
            DeviceId = PickDevice(finalStatus).Id,
            ReportedById = reporterId,
        };
        Record(IssueHistoryType.Created, reporterId, to: IssueStatus.Open);

        if (random.NextDouble() < 0.15)
        {
            ChangeSeverity();
        }
        if (finalStatus is IssueStatus.InProgress or IssueStatus.Resolved || random.NextDouble() < 0.3)
        {
            Assign();
        }
        if (finalStatus is IssueStatus.InProgress or IssueStatus.Resolved)
        {
            MoveTo(IssueStatus.InProgress, _issue.AssignedToId, note: null);
            if (random.NextDouble() < 0.4)
            {
                Record(IssueHistoryType.Commented, _issue.AssignedToId, note: Pick(DemoIssueTexts.WorkNotes));
            }
        }
        if (finalStatus == IssueStatus.Resolved)
        {
            MoveTo(IssueStatus.Resolved, _issue.AssignedToId, note: text.Resolution);
            _issue.ResolutionNote = text.Resolution;
            _issue.ResolvedAt = _time;
        }
        if (finalStatus == IssueStatus.Canceled)
        {
            MoveTo(IssueStatus.Canceled, Pick(adminIds), note: Pick(DemoIssueTexts.CancelReasons));
        }
        if (finalStatus is IssueStatus.Open or IssueStatus.Canceled && random.NextDouble() < DeletedShareOfOpenOrCanceled)
        {
            var adminId = Pick(adminIds);
            var reason = Pick(SeededDeleteReasons);
            Record(
                IssueHistoryType.Deleted,
                adminId,
                changes: [new() { Field = nameof(Issue.DeleteReason), OldValue = null, NewValue = reason.ToString() }]
            );
            _issue.DeletedAt = _time;
            _issue.DeletedById = adminId;
            _issue.DeleteReason = reason;
        }

        return new SeededIssue(_issue, createdAt, _time);
    }

    private IssueStatus PickStatus(TimeSpan age) =>
        age.TotalDays switch
        {
            < 7 => Pick([(IssueStatus.Open, 50), (IssueStatus.InProgress, 35), (IssueStatus.Resolved, 10), (IssueStatus.Canceled, 5)]),
            < 30 => Pick([(IssueStatus.Open, 25), (IssueStatus.InProgress, 30), (IssueStatus.Resolved, 35), (IssueStatus.Canceled, 10)]),
            _ => Pick([(IssueStatus.Open, 8), (IssueStatus.InProgress, 7), (IssueStatus.Resolved, 72), (IssueStatus.Canceled, 13)]),
        };

    // Inactive stations only have old, closed issues.
    private Device PickDevice(IssueStatus status) =>
        status is IssueStatus.Resolved or IssueStatus.Canceled && _inactiveDevices.Length > 0 && random.NextDouble() < 0.08
            ? Pick(_inactiveDevices)
            : Pick(_activeDevices);

    private void ChangeSeverity()
    {
        var oldSeverity = _issue.Severity;
        var newSeverity = Pick(SeverityWeights);
        if (newSeverity == oldSeverity)
        {
            return;
        }
        _issue.Severity = newSeverity;
        Record(
            IssueHistoryType.Updated,
            Pick(technicianIds),
            changes: [new() { Field = nameof(Issue.Severity), OldValue = oldSeverity.ToString(), NewValue = newSeverity.ToString() }]
        );
    }

    private void Assign()
    {
        var assigneeId = Pick(technicianIds);
        _issue.AssignedToId = assigneeId;
        Record(
            IssueHistoryType.Assigned,
            Pick(adminIds),
            changes: [new() { Field = nameof(Issue.AssignedToId), OldValue = null, NewValue = assigneeId.ToString() }]
        );
    }

    private void MoveTo(IssueStatus status, int? changedById, string? note)
    {
        var from = _issue.Status;
        _issue.Status = status;
        Record(IssueHistoryType.StatusChanged, changedById, from: from, to: status, note: note);
    }

    private void Record(
        IssueHistoryType type,
        int? changedById,
        IssueStatus? from = null,
        IssueStatus? to = null,
        string? note = null,
        List<IssueFieldChange>? changes = null
    )
    {
        if (type != IssueHistoryType.Created)
        {
            Advance();
        }
        _issue.History.Add(
            new IssueHistory
            {
                IssueId = _issue.Id,
                Type = type,
                FromStatus = from,
                ToStatus = to,
                Note = note,
                Changes = changes ?? [],
                ChangedById = changedById,
                OccurredAt = _time,
            }
        );
    }

    // Each event happens between 10 minutes and 2 days after the previous one, never in the future.
    private void Advance()
    {
        var next = _time + TimeSpan.FromMinutes(random.Next(10, 2 * 24 * 60));
        _time = next < now ? next : now;
    }

    private T Pick<T>(IReadOnlyList<T> options) => options[random.Next(options.Count)];

    private T Pick<T>((T Value, int Weight)[] options)
    {
        var roll = random.Next(options.Sum(o => o.Weight));
        foreach (var (value, weight) in options)
        {
            if (roll < weight)
            {
                return value;
            }
            roll -= weight;
        }
        throw new InvalidOperationException("Weights must be positive.");
    }
}
