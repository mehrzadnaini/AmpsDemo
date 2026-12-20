namespace Maintenance.Issues;

// Part of the API contract: the app translates these keys, so never rename one.
public static class IssueErrorCodes
{
    public const string InvalidDevice = "INVALID_DEVICE";
    public const string InactiveStation = "INACTIVE_STATION";
    public const string CursorRequired = "CURSOR_REQUIRED";
    public const string IssueNotFound = "ISSUE_NOT_FOUND";
    public const string InvalidAssignee = "INVALID_ASSIGNEE";
    public const string EditForbidden = "ISSUE_EDIT_FORBIDDEN";
    public const string DeleteForbidden = "ISSUE_DELETE_FORBIDDEN";
    public const string DeleteNoteRequired = "DELETE_NOTE_REQUIRED";
}
