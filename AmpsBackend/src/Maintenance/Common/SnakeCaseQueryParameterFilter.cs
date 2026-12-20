using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace Maintenance.Common;

// Names query parameters in the OpenAPI document the way SnakeCaseQueryValueProviderFactory reads them.
public sealed class SnakeCaseQueryParameterFilter : IParameterFilter
{
    public void Apply(IOpenApiParameter parameter, ParameterFilterContext context)
    {
        if (parameter is OpenApiParameter { In: ParameterLocation.Query } query && query.Name is { } name)
        {
            query.Name = ApiNaming.ToApiName(name);
        }
    }
}
