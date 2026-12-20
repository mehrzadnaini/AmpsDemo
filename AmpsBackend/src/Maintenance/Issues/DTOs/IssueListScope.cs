namespace Maintenance.Issues.DTOs;

// Relative to the signed-in user, who comes from the token, so no one can ask for another user's issues.
public enum IssueListScope
{
    Assigned = 1,
    Reported = 2,
}
