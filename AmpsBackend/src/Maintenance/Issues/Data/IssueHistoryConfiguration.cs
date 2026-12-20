using Maintenance.Issues.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Maintenance.Issues.Data;

public sealed class IssueHistoryConfiguration : IEntityTypeConfiguration<IssueHistory>
{
    public void Configure(EntityTypeBuilder<IssueHistory> builder)
    {
        builder.ToTable(table =>
        {
            table.HasCheckConstraint(
                "ck_issue_history_statuses",
                "(type <> 'Created' OR to_status IS NOT NULL) "
                    + "AND (type <> 'StatusChanged' OR (from_status IS NOT NULL AND to_status IS NOT NULL))"
            );
            table.HasCheckConstraint("ck_issue_history_comment", "type <> 'Commented' OR note IS NOT NULL");
        });

        // Matches Issue's soft-delete filter, so a deleted issue's history is hidden with it.
        builder.HasQueryFilter(h => h.Issue!.DeletedAt == null);

        builder.Property(h => h.Type).HasConversion<string>().HasMaxLength(30);
        builder.Property(h => h.FromStatus).HasConversion<string>().HasMaxLength(30);
        builder.Property(h => h.ToStatus).HasConversion<string>().HasMaxLength(30);
        builder.Property(h => h.Note).HasMaxLength(2000);
        builder.ComplexCollection(h => h.Changes, changes => changes.ToJson());

        builder.HasOne(h => h.Issue).WithMany(i => i.History).HasForeignKey(h => h.IssueId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(h => h.ChangedBy).WithMany().HasForeignKey(h => h.ChangedById).OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(h => new { h.IssueId, h.OccurredAt });
    }
}
