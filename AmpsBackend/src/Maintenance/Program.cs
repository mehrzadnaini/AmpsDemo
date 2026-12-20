using System.Text.Json.Serialization;
using Maintenance.Auth;
using Maintenance.Common;
using Maintenance.Data;
using Maintenance.Issues;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

var connectionString =
    builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("Connection string 'Default' is not set");

builder
    .Services.AddControllers(options =>
        options.Conventions.Add(new RoutePrefixConvention("api/v1"))
    )
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        // Keeps internal type names and parser details out of 400 responses for malformed JSON.
        options.AllowInputFormatterExceptionMessages = false;
    });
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
    options.AddSecurityDefinition(
        "Bearer",
        new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Paste the accessToken from POST /api/v1/auth/login.",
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

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
