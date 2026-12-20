using System.Text.Json;
using System.Text.Json.Serialization;
using Maintenance.Auth;
using Maintenance.Common;
using Maintenance.Data;
using Maintenance.Issues;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

var connectionString =
    builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is not set");

builder
    .Services.AddControllers(options =>
    {
        options.Conventions.Add(new RoutePrefixConvention("api/v1"));
        var query = options.ValueProviderFactories.OfType<QueryStringValueProviderFactory>().Single();
        options.ValueProviderFactories[options.ValueProviderFactories.IndexOf(query)] =
            new SnakeCaseQueryValueProviderFactory();
    })
    .AddJsonOptions(options =>
    {
        ConfigureApiJson(options.JsonSerializerOptions);
        // Keeps internal type names and parser details out of 400 responses for malformed JSON.
        options.AllowInputFormatterExceptionMessages = false;
    });
// ProblemDetails written outside MVC (exception handler, status code pages) use these options.
builder.Services.ConfigureHttpJsonOptions(options => ConfigureApiJson(options.SerializerOptions));
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddNpgsql<AppDbContext>(
    connectionString,
    optionsAction: options =>
    {
        options.UseSnakeCaseNamingConvention();
        if (builder.Environment.IsDevelopment())
        {
            // EF calls UseSeeding from `dotnet ef database update` and UseAsyncSeeding from MigrateAsync.
            options
                .UseSeeding(
                    (context, _) =>
                        DemoDataSeeder
                            .SeedAsync(context, CancellationToken.None)
                            .GetAwaiter()
                            .GetResult()
                )
                .UseAsyncSeeding((context, _, ct) => DemoDataSeeder.SeedAsync(context, ct));
        }
    }
);

builder.Services.AddAuthFeature();
builder.Services.AddIssuesFeature();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "AMPS API", Version = "v1" });
    options.SupportNonNullableReferenceTypes();
    options.NonNullableReferenceTypesAsRequired();
    // Lets a referenced object be marked nullable (assigned_to: null); a bare $ref can't carry nullable.
    options.UseAllOfToExtendReferenceSchemas();
    options.ParameterFilter<SnakeCaseQueryParameterFilter>();
    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Paste the access_token from POST /api/v1/auth/login.",
        }
    );
    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = [],
    });
});

var app = builder.Build();

app.UseExceptionHandler();
// Gives empty error responses (e.g. the 401 from JWT authentication) a ProblemDetails body too.
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    // Creates the schema and demo users on first run, so a reviewer needs no manual database step.
    await using (var scope = app.Services.CreateAsyncScope())
    {
        await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    }

    app.UseSwagger(options => options.RouteTemplate = "api/{documentName}/swagger.json");
    app.UseSwaggerUI(options =>
    {
        options.RoutePrefix = "api/v1";
        options.SwaggerEndpoint("/api/v1/swagger.json", "AMPS API v1");
    });
}

// The app calls the API over plain HTTP in development (emulator 10.0.2.2, a phone's LAN IP), which a redirect would break.
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

static void ConfigureApiJson(JsonSerializerOptions options)
{
    options.PropertyNamingPolicy = ApiNaming.Policy;
    // Also renames ValidationProblemDetails error keys (DeviceId → device_id) to match the request fields.
    options.DictionaryKeyPolicy = ApiNaming.Policy;
    options.Converters.Add(new JsonStringEnumConverter());
}
