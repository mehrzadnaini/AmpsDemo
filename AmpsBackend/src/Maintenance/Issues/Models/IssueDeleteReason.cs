namespace Maintenance.Issues.Models;

public enum IssueDeleteReason
{
    InvalidDevice = 1,
    Duplicate = 2,
    WrongRecord = 3,
    FalseAlarm = 4,
    TestEntry = 5,
    Other = 99,
}
