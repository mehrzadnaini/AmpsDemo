using Maintenance.Issues.Services;

namespace Maintenance.Issues;

public static class IssuesServiceCollectionExtensions
{
    public static IServiceCollection AddIssuesFeature(this IServiceCollection services)
    {
        services.AddScoped<IIssueService, IssueService>();
        return services;
    }
}
