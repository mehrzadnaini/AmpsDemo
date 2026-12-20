namespace Maintenance.Common;

// Codes shared by every feature. Values are part of the API contract: the app translates them, so never rename one.
public static class ErrorCodes
{
    public const string UserNotFound = "USER_NOT_FOUND";
    public const string ConcurrencyConflict = "CONCURRENCY_CONFLICT";
}
