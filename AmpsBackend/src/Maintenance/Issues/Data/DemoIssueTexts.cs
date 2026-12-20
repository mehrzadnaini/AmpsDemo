using Maintenance.Issues.Models;

namespace Maintenance.Issues.Data;

internal sealed record DemoIssueText(string Title, string Description, string Resolution);

internal static class DemoIssueTexts
{
    public static readonly IReadOnlyDictionary<IssueCategory, DemoIssueText[]> ByCategory =
        new Dictionary<IssueCategory, DemoIssueText[]>
        {
            [IssueCategory.Connector] =
            [
                new("Connector latch broken", "The Type 2 latch doesn't lock, so the plug falls out during charging.", "Replaced the socket latch mechanism."),
                new("Bent pin in Type 2 socket", "One pin in the socket is bent; vehicles fail to start a session.", "Replaced the Type 2 socket."),
                new("Socket lid won't close", "The socket lid hinge is cracked and the lid stays open in the rain.", "Fitted a new lid and hinge."),
                new("Burn marks on connector", "Discoloured plastic around the connector pins, possible overheating.", "Replaced the connector and tightened the terminals."),
            ],
            [IssueCategory.Cable] =
            [
                new("Charging cable cut", "Outer sheath of the cable is cut through near the plug.", "Replaced the charging cable."),
                new("Cable insulation worn", "Insulation is worn where the cable rubs against the kerb.", "Replaced the cable and fitted a cable holder."),
                new("Cable holder missing", "Cable lies on the ground; the holder has been removed.", "Mounted a new cable holder."),
            ],
            [IssueCategory.Electrical] =
            [
                new("RCD keeps tripping", "The residual current device trips a few minutes into every session.", "Replaced the faulty RCD and tested the circuit."),
                new("No power to charger", "Charger is completely dark; no LED, no response.", "Reset the breaker and replaced a blown fuse."),
                new("Charging stops after a few minutes", "Sessions start normally and stop after 5 to 10 minutes.", "Tightened loose phase terminals."),
                new("Charger overheating", "Housing is hot to the touch and power is reduced.", "Cleaned the vents and replaced the fan."),
            ],
            [IssueCategory.Connectivity] =
            [
                new("Charger offline", "The charger has not reported to Charge Amps Cloud for several hours.", "Restarted the modem and restored the connection."),
                new("Weak 4G signal", "Frequent disconnects; signal strength is low at this spot.", "Fitted an external 4G antenna."),
                new("Wi-Fi connection drops", "The charger loses Wi-Fi several times a day.", "Moved the charger to the site's dedicated network."),
            ],
            [IssueCategory.Authorization] =
            [
                new("RFID tag not accepted", "Registered RFID tags are rejected at this charger.", "Re-synced the charger's authorization list."),
                new("Can't start a session from the app", "The app shows the charger but starting a session times out.", "Updated the charger's cloud registration."),
            ],
            [IssueCategory.Firmware] =
            [
                new("Firmware update failed", "The last update stopped halfway and the charger shows an error.", "Re-flashed the firmware on site."),
                new("Charger stuck in error state", "Status light is red and the charger ignores new sessions.", "Updated the firmware and cleared the error."),
                new("Error code shown after reboot", "An error code appears every time the charger restarts.", "Applied the vendor's firmware fix."),
            ],
            [IssueCategory.PhysicalDamage] =
            [
                new("Housing cracked", "Front cover is cracked, probably from an impact.", "Replaced the front cover."),
                new("Charger hit by a vehicle", "Unit is tilted on its mount after a collision.", "Replaced the mount and realigned the charger."),
                new("Vandalised display panel", "Display panel is scratched and partly unreadable.", "Replaced the display panel."),
                new("Pole mount loose", "The charger wobbles on its pole mount.", "Tightened and secured the pole mount."),
            ],
            [IssueCategory.Other] =
            [
                new("Instruction sticker missing", "The user instruction sticker has been removed.", "Applied a new sticker plate."),
                new("Parking bay blocked", "A non-electric car is regularly parked in the charging bay.", "Site owner added signage and enforcement."),
            ],
        };

    public static readonly string[] WorkNotes =
    [
        "Ordered a replacement part.",
        "Waiting for the site owner to give access.",
        "Checked on site; fault confirmed.",
        "Remote diagnostics run; logs attached to the work order.",
        "Spare part arrives later this week.",
    ];

    public static readonly string[] CancelReasons =
    [
        "Duplicate of an existing report.",
        "Could not reproduce on site.",
        "Device replaced as part of an upgrade.",
        "Reported in error.",
    ];
}
