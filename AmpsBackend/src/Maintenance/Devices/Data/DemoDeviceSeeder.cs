using Maintenance.Devices.Models;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Devices.Data;

public static class DemoDeviceSeeder
{
    private static readonly (string StationCode, int DeviceCount)[] DevicesPerStation =
    [
        ("STO-001", 10),
        ("STO-002", 9),
        ("STO-003", 8),
        ("STO-004", 10),
        ("STO-005", 9),
        ("STO-006", 8),
        ("GOT-001", 9),
        ("MMX-001", 8),
        ("OSL-001", 10),
        ("CPH-001", 9),
    ];

    private static readonly DeviceModel[] ModelRotation =
    [
        DeviceModel.Aura2,
        DeviceModel.DawnProfessional,
        DeviceModel.Dawn,
        DeviceModel.Luna,
    ];

    public static async Task SeedAsync(DbContext context, CancellationToken ct)
    {
        var devices = context.Set<Device>();
        var existingSerials = await devices.Select(d => d.SerialNumber).ToHashSetAsync(ct);
        var stations = await context.Set<Station>().ToDictionaryAsync(s => s.Code, ct);

        devices.AddRange(
            CreateDemoDevices(stations).Where(d => !existingSerials.Contains(d.SerialNumber))
        );

        await context.SaveChangesAsync(ct);
    }

    // Serial numbers are derived from the fixed layout above, so they stay the same on every run.
    private static IEnumerable<Device> CreateDemoDevices(Dictionary<string, Station> stations)
    {
        var serialsPerModel = ModelRotation.ToDictionary(m => m, _ => 0);

        for (var stationIndex = 0; stationIndex < DevicesPerStation.Length; stationIndex++)
        {
            var (stationCode, deviceCount) = DevicesPerStation[stationIndex];
            var station = stations[stationCode];

            for (var i = 0; i < deviceCount; i++)
            {
                var model = ModelRotation[(stationIndex + i) % ModelRotation.Length];
                var serial = 100000 + ++serialsPerModel[model];

                yield return new Device
                {
                    StationId = station.Id,
                    Model = model,
                    SerialNumber = $"{SerialPrefix(model)}-{serial}",
                    IsActive = station.IsActive,
                };
            }
        }
    }

    private static string SerialPrefix(DeviceModel model) =>
        model switch
        {
            DeviceModel.Luna => "LU",
            DeviceModel.Dawn => "DW",
            DeviceModel.DawnProfessional => "DP",
            DeviceModel.Aura2 => "A2",
            _ => throw new ArgumentOutOfRangeException(nameof(model), model, null),
        };
}
