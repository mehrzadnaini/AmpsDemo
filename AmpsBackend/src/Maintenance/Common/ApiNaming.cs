using System.Text.Json;

namespace Maintenance.Common;

// The API's public names (JSON properties, query parameters, validation error keys) are snake_case,
// like the database; C# keeps its own PascalCase names and these convert at the edge.
public static class ApiNaming
{
    public static readonly JsonNamingPolicy Policy = JsonNamingPolicy.SnakeCaseLower;

    public static string ToApiName(string name) => string.Join('.', name.Split('.').Select(Policy.ConvertName));
}
