using Maintenance.Issues.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maintenance.Issues.Data;

public sealed class IssueConfiguration : IEntityTypeConfiguration<Issue>
{
    private const string NotDeleted = "deleted_at IS NULL";

    public void Configure(EntityTypeBuilder<Issue> builder)
    {
        builder.ToTable(table =>
        {
            // Only issues raised by monitoring have no human reporter.
            table.HasCheckConstraint(
                "ck_issues_reporter",
                "source = 'AutoDetected' OR reported_by_id IS NOT NULL"
            );
            table.HasCheckConstraint(
                "ck_issues_resolved_at",
                "(status = 'Resolved') = (resolved_at IS NOT NULL)"
            );
            table.HasCheckConstraint(
                "ck_issues_deleted",
                "(deleted_at IS NULL) = (deleted_by_id IS NULL)"
            );
            table.HasCheckConstraint(
                "ck_issues_delete_reason",
                "(deleted_at IS NULL) = (delete_reason IS NULL)"
            );
            // Services trim and validate first; this catches rows written any other way.
            table.HasCheckConstraint("ck_issues_title_trimmed", "title = btrim(title) AND length(title) >= 2");
        });

        builder.HasQueryFilter(i => i.DeletedAt == null);

        builder.Property(i => i.Title).HasMaxLength(120);
        builder.Property(i => i.Description).HasMaxLength(2000);
        builder.Property(i => i.ResolutionNote).HasMaxLength(2000);
        builder.Property(i => i.Category).HasConversion<string>().HasMaxLength(30);
        builder.Property(i => i.Source).HasConversion<string>().HasMaxLength(30);
        builder.Property(i => i.Status).HasConversion<string>().HasMaxLength(30);
        builder.Property(i => i.Severity).HasConversion<string>().HasMaxLength(30);
        builder.Property(i => i.DeleteReason).HasConversion<string>().HasMaxLength(30);
        builder.Property(i => i.DeleteNote).HasMaxLength(500);
        builder.Property(i => i.Version).IsRowVersion();

        builder.HasOne(i => i.Device).WithMany().HasForeignKey(i => i.DeviceId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(i => i.ReportedBy).WithMany().HasForeignKey(i => i.ReportedById).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(i => i.AssignedTo).WithMany().HasForeignKey(i => i.AssignedToId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(i => i.DeletedBy).WithMany().HasForeignKey(i => i.DeletedById).OnDelete(DeleteBehavior.Restrict);

        // The list pages by (created_at, id), newest first; soft-deleted rows never appear in it.
        builder.HasIndex(i => new { i.CreatedAt, i.Id }).IsDescending(true, true).HasFilter(NotDeleted);
        builder.HasIndex(i => i.DeviceId).HasFilter(NotDeleted);
        builder.HasIndex(i => i.Status).HasFilter(NotDeleted);
        builder.HasIndex(i => i.Category).HasFilter(NotDeleted);
        builder.HasIndex(i => i.Severity).HasFilter(NotDeleted);
        builder.HasIndex(i => i.Source).HasFilter(NotDeleted);
    }
}
