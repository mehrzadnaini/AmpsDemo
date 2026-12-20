namespace Maintenance.Issues;

// Part of the API contract: the app translates these keys, so never rename one.
public static class IssueErrorCodes
{
    public const string InvalidDevice = "INVALID_DEVICE";
    public const string InactiveStation = "INACTIVE_STATION";
    public const string CursorRequired = "CURSOR_REQUIRED";
}
