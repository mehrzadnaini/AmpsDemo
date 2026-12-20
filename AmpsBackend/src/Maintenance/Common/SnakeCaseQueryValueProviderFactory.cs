using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace Maintenance.Common;

// Model binding looks up C# property names (DeviceId); this maps each lookup to the API's query name (device_id).
public sealed class SnakeCaseQueryValueProviderFactory : IValueProviderFactory
{
    public Task CreateValueProviderAsync(ValueProviderFactoryContext context)
    {
        var query = new QueryStringValueProvider(
            BindingSource.Query,
            context.ActionContext.HttpContext.Request.Query,
            CultureInfo.InvariantCulture
        );
        context.ValueProviders.Add(new SnakeCaseValueProvider(query));
        return Task.CompletedTask;
    }

    // IBindingSourceValueProvider, so [FromQuery] parameters (which only read query providers) still use it.
    private sealed class SnakeCaseValueProvider(IValueProvider inner) : IBindingSourceValueProvider
    {
        public IValueProvider? Filter(BindingSource bindingSource) =>
            bindingSource.CanAcceptDataFrom(BindingSource.Query) ? this : null;

        public bool ContainsPrefix(string prefix) => inner.ContainsPrefix(ApiNaming.ToApiName(prefix));

        public ValueProviderResult GetValue(string key) => inner.GetValue(ApiNaming.ToApiName(key));
    }
}
