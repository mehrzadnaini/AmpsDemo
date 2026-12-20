using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Maintenance.Data;
using Maintenance.Devices.Models;
using Maintenance.Users.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;

namespace Maintenance.Tests.Issues;

// Through HTTP, so they cover what the service tests can't: the user and role read from the token,
// snake_case JSON and query names, and errors turned into ProblemDetails with their status and code.
[Collection(PostgresCollection.Name)]
public sealed class IssueEndpointTests(PostgresFixture database) : IAsyncLifetime
{
    private const string TechnicianEmail = "technician1@amps.test";
    private const string OtherTechnicianEmail = "technician2@amps.test";
    private const string AdminEmail = "admin1@amps.test";
    private const string Password = "password1";

    private WebApplicationFactory<Program> _factory = null!;
    private int _deviceId;
    private int _technicianId;

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync()
    {
        await using (var context = new AppDbContext(database.Options, TimeProvider.System))
        {
            await context.Database.ExecuteSqlRawAsync(
                "TRUNCATE issue_history, issues, devices, stations, users RESTART IDENTITY CASCADE",
                Ct
            );
            var station = new Station
            {
                Code = "STO-001",
                Name = "T-Centralen",
                City = City.Stockholm,
                Latitude = 59.33,
                Longitude = 18.06,
            };
            context.Stations.Add(station);
            await context.SaveChangesAsync(Ct);

            var device = new Device { StationId = station.Id, Model = DeviceModel.Aura2, SerialNumber = "A2-100001" };
            var technician = NewUser("Technician 1", TechnicianEmail, UserRole.Technician);
            context.AddRange(
                device,
                technician,
                NewUser("Technician 2", OtherTechnicianEmail, UserRole.Technician),
                NewUser("Admin 1", AdminEmail, UserRole.Admin)
            );
            await context.SaveChangesAsync(Ct);
            (_deviceId, _technicianId) = (device.Id, technician.Id);
        }

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            // Not Development, so startup neither migrates nor seeds demo data: the fixture owns the schema.
            builder.UseEnvironment("Testing");
            builder.UseSetting("ConnectionStrings:Default", database.ConnectionString);
            builder.UseSetting("Jwt:SigningKey", "test-only-signing-key-of-at-least-32-characters");
        });
    }

    public async ValueTask DisposeAsync() => await _factory.DisposeAsync();

    [Fact]
    public async Task Requests_without_a_token_are_unauthorized()
    {
        var response = await _factory.CreateClient().GetAsync("/api/v1/issues", Ct);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Creating_an_issue_uses_the_signed_in_user_as_reporter()
    {
        var technician = await SignInAsync(TechnicianEmail);

        var response = await CreateAsync(technician, "Cable cut");
        var id = (await ReadAsync(response)).GetProperty("id").GetGuid();
        var details = await ReadAsync(await technician.GetAsync($"/api/v1/issues/{id}", Ct));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal($"/api/v1/issues/{id}", response.Headers.Location?.OriginalString);
        Assert.Equal(_technicianId, details.GetProperty("reported_by").GetProperty("id").GetInt32());
    }

    [Fact]
    public async Task An_invalid_create_is_a_400_with_snake_case_field_errors()
    {
        var technician = await SignInAsync(TechnicianEmail);

        var response = await technician.PostAsJsonAsync(
            "/api/v1/issues",
            new { title = "Cable cut", category = "Cable", source = "Inspection", severity = "High", device_id = 9999 },
            Ct
        );

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await ReadAsync(response)).GetProperty("errors");
        Assert.Equal("INVALID_DEVICE", errors.GetProperty("device_id")[0].GetString());
    }

    [Fact]
    public async Task Everyone_sees_every_issue_and_the_snake_case_scope_query_narrows_it_to_the_user()
    {
        var technician = await SignInAsync(TechnicianEmail);
        var other = await SignInAsync(OtherTechnicianEmail);
        var admin = await SignInAsync(AdminEmail);
        await CreateAsync(technician, "Mine");
        await CreateAsync(other, "Someone else's");

        var technicianList = await ListTitlesAsync(technician, "/api/v1/issues");
        var technicianReported = await ListTitlesAsync(technician, "/api/v1/issues?scope=Reported");
        var adminReported = await ListTitlesAsync(admin, "/api/v1/issues?scope=Reported");

        Assert.Equal(["Someone else's", "Mine"], technicianList);
        Assert.Equal(["Mine"], technicianReported);
        Assert.Empty(adminReported);
    }

    [Fact]
    public async Task Editing_another_technician_s_issue_is_a_403_problem()
    {
        var other = await SignInAsync(OtherTechnicianEmail);
        var technician = await SignInAsync(TechnicianEmail);
        var id = await CreateIdAsync(other, "Someone else's");

        var details = await technician.GetAsync($"/api/v1/issues/{id}", Ct);
        var version = (await ReadAsync(details)).GetProperty("issue").GetProperty("version").GetUInt32();
        var response = await UpdateTitleAsync(technician, id, "Not mine to change", version);

        Assert.Equal(HttpStatusCode.OK, details.StatusCode);
        await AssertProblemAsync(response, HttpStatusCode.Forbidden, "ISSUE_EDIT_FORBIDDEN");
    }

    [Fact]
    public async Task Saving_a_stale_version_is_a_409_problem()
    {
        var technician = await SignInAsync(TechnicianEmail);
        var id = await CreateIdAsync(technician, "Cable cut");
        var issue = (await ReadAsync(await technician.GetAsync($"/api/v1/issues/{id}", Ct))).GetProperty("issue");
        var version = issue.GetProperty("version").GetUInt32();

        var first = await UpdateTitleAsync(technician, id, "First save", version);
        var second = await UpdateTitleAsync(technician, id, "Second save", version);

        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        await AssertProblemAsync(second, HttpStatusCode.Conflict, "CONCURRENCY_CONFLICT");
    }

    [Fact]
    public async Task Deleting_someone_else_s_issue_as_its_assignee_is_a_403_problem()
    {
        var technician = await SignInAsync(TechnicianEmail);
        var other = await SignInAsync(OtherTechnicianEmail);
        var admin = await SignInAsync(AdminEmail);
        var id = await CreateIdAsync(other, "Assigned to me");
        var issue = (await ReadAsync(await admin.GetAsync($"/api/v1/issues/{id}", Ct))).GetProperty("issue");
        await admin.PutAsJsonAsync(
            $"/api/v1/issues/{id}",
            new
            {
                title = "Assigned to me",
                category = "Cable",
                severity = "High",
                status = "Open",
                assigned_to_id = _technicianId,
                version = issue.GetProperty("version").GetUInt32(),
            },
            Ct
        );

        var response = await DeleteAsync(technician, id, new { reason = "Duplicate" });

        await AssertProblemAsync(response, HttpStatusCode.Forbidden, "ISSUE_DELETE_FORBIDDEN");
    }

    [Fact]
    public async Task Delete_reads_the_reason_from_the_body_and_answers_204()
    {
        var technician = await SignInAsync(TechnicianEmail);
        var id = await CreateIdAsync(technician, "Logged twice");

        var withoutNote = await DeleteAsync(technician, id, new { reason = "Other" });
        var deleted = await DeleteAsync(technician, id, new { reason = "Duplicate", note = "Same as STO-001's" });
        var afterwards = await technician.GetAsync($"/api/v1/issues/{id}", Ct);

        Assert.Equal(HttpStatusCode.BadRequest, withoutNote.StatusCode);
        var errors = (await ReadAsync(withoutNote)).GetProperty("errors");
        Assert.Equal("DELETE_NOTE_REQUIRED", errors.GetProperty("note")[0].GetString());
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, afterwards.StatusCode);
    }

    private async Task<HttpClient> SignInAsync(string email)
    {
        var client = _factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/v1/auth/login", new { email, password = Password }, Ct);
        response.EnsureSuccessStatusCode();
        var token = (await ReadAsync(response)).GetProperty("access_token").GetString();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    private Task<HttpResponseMessage> CreateAsync(HttpClient client, string title) =>
        client.PostAsJsonAsync(
            "/api/v1/issues",
            new { title, category = "Cable", source = "Inspection", severity = "High", device_id = _deviceId },
            Ct
        );

    private async Task<Guid> CreateIdAsync(HttpClient client, string title)
    {
        var response = await CreateAsync(client, title);
        response.EnsureSuccessStatusCode();
        return (await ReadAsync(response)).GetProperty("id").GetGuid();
    }

    private static Task<HttpResponseMessage> UpdateTitleAsync(HttpClient client, Guid id, string title, uint version) =>
        client.PutAsJsonAsync(
            $"/api/v1/issues/{id}",
            new { title, category = "Cable", severity = "High", status = "Open", version },
            Ct
        );

    private static Task<HttpResponseMessage> DeleteAsync(HttpClient client, Guid id, object body) =>
        client.SendAsync(
            new HttpRequestMessage(HttpMethod.Delete, $"/api/v1/issues/{id}") { Content = JsonContent.Create(body) },
            Ct
        );

    private static async Task<string?[]> ListTitlesAsync(HttpClient client, string url)
    {
        var page = await ReadAsync(await client.GetAsync(url, Ct));
        return [.. page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("title").GetString())];
    }

    private static async Task AssertProblemAsync(HttpResponseMessage response, HttpStatusCode status, string code)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(code, (await ReadAsync(response)).GetProperty("code").GetString());
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<JsonElement>(Ct));

    private static User NewUser(string name, string email, UserRole role)
    {
        var user = new User
        {
            Name = name,
            Email = email,
            PasswordHash = string.Empty,
            Role = role,
        };
        user.PasswordHash = new PasswordHasher<User>().HashPassword(user, Password);
        return user;
    }
}
