# AmpsBackend: Maintenance API

ASP.NET Core Web API on .NET 10, with controllers. Nullable reference types and implicit usings are enabled.

## Layout: one folder per feature
```
AmpsBackend.slnx
global.json                      selects Microsoft.Testing.Platform as the test runner
src/Maintenance/                 the API project
  Issues/                        the core feature (list with filters, details, create/update/delete)
    Controllers/                 HTTP endpoints only: map requests to services, return results
    DTOs/                        request/response types; never return entities directly
    Models/                      entities and enums (Issue, IssueHistory, IssueCategory, IssueSource, IssueStatus, IssueSeverity, IssueHistoryType)
    Data/                        the feature's EF mapping: one IEntityTypeConfiguration<T> per entity
    Services/                    business logic, using AppDbContext directly
    IssuesServiceCollectionExtensions.cs   AddIssuesFeature(): registers the feature's services
  Users/                         same shape; the User entity, its mapping and DemoUserSeeder
  Devices/                       same shape; Station (code, name, City enum, location, IsActive) and Device (station, DeviceModel enum, serial number, IsActive)
  Auth/                          JWT sign-in: AuthController (login, me), TokenService, JwtOptions, AddAuthFeature()
  Data/                          shared: AppDbContext (one DbSet per entity), seed data
    Migrations/                  EF Core migrations (generated, don't hand-edit)
  Common/                        cross-cutting host pieces (RoutePrefixConvention)
  Program.cs                     host setup + one Add<Feature>Feature() call per feature
tests/Maintenance.Tests/         xUnit v3 (references src/Maintenance)
  Issues/  Users/                tests mirror the feature folders
```

- **Feature folders are plural** (`Issues/`, `Users/`), and the main entity singular (`Issue`, `User`). The folder becomes the namespace (`Maintenance.Users`), and a namespace with the same name as its class (`Maintenance.User.User`) gives the error "'User' is a namespace but is used like a type".
- **Namespaces follow folders:** `Maintenance.Issues.Services`, `Maintenance.Data`. Use file-scoped namespaces.
- **Inside a feature, dependencies flow one way:** Controllers → Services → `Data` (AppDbContext). Controllers never use `AppDbContext` directly, and Models never reference DTOs.
- **Between features:** a feature doesn't use another feature's services or DTOs directly. If it needs something from another feature, that feature exposes it through an interface in its `Services/`, registered by its own `Add<Feature>Feature()`. Entities may reference each other for EF relationships (an `Issue` reported by a `User`).
- **`Data/` is shared infrastructure, not a feature.** It holds the one `AppDbContext`, with a `DbSet` per entity, plus seed data and migrations.
- **Each feature owns its EF mapping** in its own `Data/` folder (`Users/Data/UserConfiguration.cs`, an `IEntityTypeConfiguration<T>`), so features don't edit each other's mapping code. The entity points at it with `[EntityTypeConfiguration(typeof(UserConfiguration))]`, so the mapping is visible from the entity. **Every entity needs both the attribute and a `DbSet` in `AppDbContext`:** the `DbSet` is what makes EF find the entity, and the attribute is what applies its configuration. Without the attribute EF silently uses its defaults (no unique indexes, no max lengths), so check the generated migration. There's no `ApplyConfigurationsFromAssembly`, so each configuration is applied in exactly one way.
- **Registration:** each feature has a `<Feature>ServiceCollectionExtensions` class with an `Add<Feature>Feature(this IServiceCollection services)` method. `Program.cs` calls one per feature, so adding a feature adds one line there.
- **A new feature** gets the same subfolders (only the ones it needs), its registration method, its entity configurations in its own `Data/` (linked by the attribute), a `DbSet` per entity in `AppDbContext`, and a matching test folder.
- Git doesn't track empty folders, so a feature folder only appears in the repository once it has a file.

## Commands
Run from `AmpsBackend/`:
```bash
dotnet build
dotnet test
docker compose up -d db                                       # from the repo root: PostgreSQL on localhost:5433
dotnet run --project src/Maintenance --launch-profile http   # http://localhost:5009
```
The mobile app generates its API client from this document (`AmpsMobile`: `npm run api:generate`), so `AddSwaggerGen` marks non-nullable properties as required and non-null (`SupportNonNullableReferenceTypes`, `NonNullableReferenceTypesAsRequired`); otherwise every generated field would be optional. `UseAllOfToExtendReferenceSchemas()` lets a nullable object property (`assigned_to`) be typed `T | null`, which a bare `$ref` can't express. After changing an endpoint or DTO, regenerate the mobile client.

In Development, Swagger UI is at `/api/v1` (http://localhost:5009/api/v1) and the OpenAPI document (Swashbuckle) at `/api/v1/swagger.json`. Because the docs share the API's prefix, no endpoint can be named `swagger.json` or `index.html`; a future `v2` needs its own document added to the Swagger setup. Sample requests are in `src/Maintenance/Maintenance.http`.

Migrations (needs the `dotnet-ef` tool), so they land in `Data/Migrations/` rather than the project root:
```bash
dotnet ef migrations add <Name> --project src/Maintenance --output-dir Data/Migrations
```

## Conventions
- **Every route starts with `api/v1`.** `RoutePrefixConvention` (in `Common/`, registered in `AddControllers`) adds it, so controllers use relative routes: `[Route("issues")]` serves `/api/v1/issues`. Multi-word routes are kebab-case, written out (`[Route("device-models")]`). Don't use `MapGroup("api/v1").MapControllers()`, because the prefix then doesn't appear in the OpenAPI document and the generated client calls the wrong URLs. Don't start a route with `/` or `~/`, because that skips the prefix. A breaking change ships as `v2` alongside `v1`; add the Asp.Versioning package only then.
- REST resource: `/api/v1/issues` with `GET` (list, filtered by query string), `GET {id}`, `POST`, `PUT {id}`, `DELETE {id}`.
- Filtering and paging happen server-side (query parameters), not in the app.
- Validate input; return `ProblemDetails` for errors (400 validation, 404 not found).
- **Expected failures in services throw `ApiException(statusCode, code, field?)`** (`Common/`). `ApiExceptionHandler`, a global `IExceptionHandler` (`AddExceptionHandler` + `UseExceptionHandler` in Program.cs), turns it into a ProblemDetails with `title` and `code` set to the key; with a field it uses the same `errors` shape as attribute validation (`errors: { device_id: ["INVALID_DEVICE"] }`; pass the C# name, `nameof(request.DeviceId)`, and the JSON settings convert it). It also answers `DbUpdateConcurrencyException` (a stale `Version`) with 409 `CONCURRENCY_CONFLICT`. Codes are constants, never string literals: shared ones in `Common/ErrorCodes`, a feature's own in its `<Feature>ErrorCodes` (`IssueErrorCodes`). They're stable UPPER_SNAKE_CASE keys that the mobile app translates, so a code is never renamed. Controllers don't catch exceptions; anything else stays a 500 (ProblemDetails, no details outside Development). `UseStatusCodePages()` gives body-less errors such as the authentication 401 a ProblemDetails body, and `AllowInputFormatterExceptionMessages = false` keeps internal type names out of malformed-JSON 400s.
- Use `async` all the way down, and accept a `CancellationToken` in controller actions.
- Store timestamps in UTC.
- **Codes are stored uppercase** (`Station.Code`, `Device.SerialNumber`). The unique index compares case-sensitively, so a check constraint per column (`code = upper(code)`) keeps `osl-0012` and `OSL-0012` from both existing; services uppercase codes before saving.
- **The API's names are snake_case too:** JSON properties (`next_cursor`, `access_token`), query parameters (`?device_id=`) and the keys in `errors`. C# code keeps PascalCase; the conversion happens once, at the edge, all from `Common/ApiNaming`: `ConfigureApiJson` in Program.cs sets the naming and dictionary-key policy for both MVC and `ConfigureHttpJsonOptions` (error responses written outside MVC), `SnakeCaseQueryValueProviderFactory` replaces the default query-string reader so `?device_id=` binds to `DeviceId`, and `SnakeCaseQueryParameterFilter` names query parameters the same way in the OpenAPI document. So don't add `[JsonPropertyName]` or `[FromQuery(Name = ...)]`. A PascalCase query name (`?DeviceId=`) no longer binds. Enum *values* stay PascalCase (`InProgress`, `Stockholm`), as they're stored in the database. ProblemDetails' own `traceId` stays camelCase (ASP.NET writes it as extension data, outside the naming policy).
- **Database names are snake_case,** set once by `UseSnakeCaseNamingConvention()` (EFCore.NamingConventions) in Program.cs: `User` becomes table `users` with columns `password_hash` and so on, and indexes `ix_users_email`. PostgreSQL folds unquoted names to lowercase, so this keeps hand-written SQL free of quotes. Don't add `[Table]` or `[Column]` attributes, and don't prefix tables with their feature (`users`, not `users_users`). If a name ever has to differ, use `ToTable(...)` in the entity's configuration in its feature's `Data/`.
- Prefer integration tests with `WebApplicationFactory` for endpoints, and unit tests for service logic.
- Code that needs the current time takes a `TimeProvider` (registered as `TimeProvider.System`), never `DateTime.UtcNow`, so tests can use `FakeTimeProvider` from the test project.
- Comments follow the root CLAUDE.md rule: only the *why*, no XML doc comments on self-explanatory code.

## Issues (data model)
- **Id:** `Guid`, a UUIDv7, generated by Npgsql on insert (time-ordered, so inserts stay cheap, and the list sorts and pages by it). `DemoIssueGenerator` sets it itself with `Guid.CreateVersion7(createdAt)`, so seeded issues with backdated dates keep id order matching `created_at`. `CreateIssueRequest` has no id: the server always creates it. Accepting a client-generated id, so a retried create can't duplicate an issue, is a README "Next steps" item. Other entities use `int` ids (`long` for `IssueHistory`), because only the server creates them.
- **Fields:** title, description, `IssueCategory`, `IssueSource` (Inspection, CustomerComplaint, AutoDetected, PeriodicTest, AnnualTest), `IssueStatus` (Open, InProgress, Resolved, Canceled), `IssueSeverity` (Low…Critical), device, reporter, assignee, resolution note and `ResolvedAt`. Station and city come from the device, not from columns on the issue.
- **Source vs reporter:** `Source` says where the fault was detected, `ReportedBy` who logged it. An issue created through the API always has the signed-in user as reporter, also for `AutoDetected` (a technician logging a monitoring alert). A null reporter means monitoring raised it itself: the seeded issues today, a monitoring endpoint later.
- **Canceled vs deleted:** Canceled is a real report that needs no work (a duplicate, not reproducible) and stays visible. Deleted means logged by mistake.
- **Soft delete:** `DeletedAt` + `DeletedById`. A global query filter (`HasQueryFilter`) hides deleted issues from every query; use `IgnoreQueryFilters()` only on purpose. The list indexes are partial (`WHERE deleted_at IS NULL`).
- **Rules in the database (check constraints):** a reporter is required unless `Source` is `AutoDetected`; `ResolvedAt` is set exactly when the status is `Resolved` (services set or clear it); `DeletedAt` and `DeletedById` are set together.
- **Concurrency:** `Version` maps to PostgreSQL's `xmin` (`IsRowVersion()`), so a save based on stale data throws `DbUpdateConcurrencyException`; endpoints answer it with 409.
- **List paging:** keyset on the id alone, newest first: `GET /issues` takes `cursor` (an issue id) and `direction` (`Older`, the default, to scroll down; `Newer` to poll for issues created since, which needs a cursor or gives 400 `CURSOR_REQUIRED`) and `limit` (default 25, max 100), and returns `{ items, next_cursor, has_more }`. The primary key serves the sort; `(created_at DESC, id DESC)` is currently unused. Filters: `status`, `severity`, `category`, `source`, `city`, `station_id`, `device_id` and `search` (title or description, case-insensitive). One index per filter on the issue (device, status, category, severity, source); `city` and `station_id` go through the issue's device, using its index and the devices' station foreign-key index. Edits and deletes reach other users on refetch; delta sync is a README "Next steps" item.
- **History (`IssueHistory`, table `issue_history`):** one append-only row per event: `Created`, `Updated`, `StatusChanged`, `Assigned`, `Commented`, `Deleted`. It has `FromStatus`/`ToStatus` for status events, `Changes` (a `jsonb` list of `{Field, OldValue, NewValue}`, values as text, mapped with EF's `ComplexCollection(...).ToJson()`) for edits, an optional `Note` (required for `Commented`), `ChangedById` (null only for monitoring events) and `OccurredAt`, set from `TimeProvider`. It isn't an `AuditableEntity`, because rows are never updated. `long` ids (a `bigint` identity): only the server creates rows, no endpoint or foreign key refers to one, and it's the fastest-growing table. Index `(issue_id, occurred_at)` for an issue's timeline. The issue service writes the row in the same `SaveChanges` as the change, so both succeed or fail together. It shares Issue's soft-delete filter, so a deleted issue's history is hidden too.

## Auth (JWT)
- **Every endpoint requires a signed-in user** (fallback policy in `AddAuthFeature()`). Only `[AllowAnonymous]` opens one; today that's just `POST /api/v1/auth/login`. Admin-only actions use `[Authorize(Roles = nameof(UserRole.Admin))]`.
- **Endpoints:** `POST /api/v1/auth/login` → `{ access_token, expires_at, user }`, and `GET /api/v1/auth/me` → the current user. Login lowercases the email and answers an unknown email and a wrong password with the same 401.
- **Claims** are named in `AuthClaims` (`sub` = user id, `email`, `role` = the `UserRole` name); `MapInboundClaims = false` keeps them short. Read the user id with `User.FindFirst(AuthClaims.UserId)`.
- **The signing key is built only by `JwtOptions.CreateSigningKey()`**, for both signing and validation, so the two can't drift apart. `Jwt:Issuer`, `Jwt:Audience` and `Jwt:AccessTokenMinutes` are in `appsettings.json`; `Jwt:SigningKey` (32+ characters) goes in user secrets: `dotnet user-secrets set "Jwt:SigningKey" "$(openssl rand -base64 32)" --project src/Maintenance`. The options are validated at startup, so a missing key stops the API immediately.
- **Demo data** (Development only): `Data/DemoDataSeeder` runs each feature's seeder in dependency order (`DemoUserSeeder`, `DemoStationSeeder`, `DemoDeviceSeeder`, `DemoIssueSeeder`). Reference data is added only where rows are missing (users by email, stations by code, devices by serial number), so it also fills an existing database and running it again changes nothing. Issues are working data that users edit and delete, so `DemoIssueSeeder` runs only when the issues table is empty. Users: `technician1@amps.dev` … `technician8@amps.dev` (Technician) and `admin1@amps.dev`, `admin2@amps.dev` (Admin); each password is the email's local part (`technician1`), and the mobile app's demo login is `technician1`. Stations: 10, six in Stockholm and one each in Gothenburg, Malmö, Oslo and Copenhagen (`STO-006` inactive). Devices: 90 Charge Amps chargers, 8 to 10 per station with all four models at each (generated from a fixed layout in `DemoDeviceSeeder`, so serial numbers such as `A2-100001` are the same on every run); devices at an inactive station are inactive. Issues: 420, generated with a fixed random seed (same issues on every fresh database; only the dates move with "now") over the last 6 months, weighted towards recent ones. Status follows age (recent ones mostly Open or InProgress, older ones mostly Resolved or Canceled), each issue has a history that matches its path (created, assigned, status changes, notes, a few severity edits), about 1% are soft-deleted, and inactive devices only have closed issues. Auto-detected issues have no reporter and an Electrical, Connectivity or Firmware category. Because `SaveChanges` stamps the current time, the seeder sets `created_at`/`updated_at` afterwards with `ExecuteUpdate`. They're seeded through EF's `UseSeeding`/`UseAsyncSeeding`, not `HasData`, because password hashes are salted and would change in every migration. In Development the API runs `MigrateAsync()` at startup, which creates the schema and seeds. For a fresh mock database: `docker compose down -v && docker compose up -d db`, then run the API.
- **Enums are serialised as strings** in JSON (`JsonStringEnumConverter`), matching the token and the database.
- **Fixed value lists are enums stored by name** (`UserRole`, `City`, `DeviceModel`, the issue enums: `HasConversion<string>()`), so the OpenAPI document lists their values and the mobile client gets them as a typed union, e.g. for a select. Adding a value needs a code change and deploy but no migration; display labels ("Malmö", "Dawn Professional") live in the mobile app. `DeviceModel` holds the Charge Amps chargers (Luna, Dawn, Dawn Professional, Aura 2); it becomes a table only if a model needs its own data, such as power ratings.
- **Stations and devices are deactivated (`IsActive`), never deleted:** the device→station foreign key is `Restrict`, so their history (and later their issues) stays.
- **Not built yet (README "Next steps"):** refresh tokens and revocation. One access token lasts a shift (`AccessTokenMinutes`, 480).

## Decisions & trade-offs
- **Feature folders instead of global layer folders,** so everything about one area (issues, users) is in one place, matching the mobile app's `src/features/`. The layering (controller → service → data) still applies inside each feature.
- **No repository layer.** Services use `AppDbContext` directly: EF Core's `DbContext` already is a unit of work and `DbSet<T>` a repository, so another abstraction on top would only forward calls. Service tests run against a real PostgreSQL instead of mocked repositories (SQLite would behave differently for PostgreSQL-specific features such as full-text search and partial indexes). The one exception is logic that runs before any provider is involved, such as the timestamp stamping in `SaveChanges`: those tests may use the EF in-memory provider (`tests/Maintenance.Tests/Data/AppDbContextTimestampTests.cs`). Never use it for queries, constraints or anything else the database decides. Revisit only if data access ever has to work without EF Core.
- **PostgreSQL** (EF Core with the Npgsql provider, all packages on the latest 10.x to match .NET 10). It supports what the issue list needs at scale: partial indexes on active issues, and full-text search (`tsvector`) for title and description. The cost is a database server to run locally, which the README setup must cover so "clone and run" keeps working.
- **Local database and connection string.** `docker-compose.yml` at the repo root runs PostgreSQL 18 on host port 5433 (not 5432, so it doesn't clash with a locally installed PostgreSQL). `appsettings.Development.json` holds `ConnectionStrings:Default` for that container only (`amps`/`amps`, a throwaway demo password), so a reviewer can clone and run without any setup. Anyone's own connection string goes in **user secrets** (`dotnet user-secrets set "ConnectionStrings:Default" "..." --project src/Maintenance`), which override the Development file; never commit a real one. Program.cs fails at startup if `Default` is missing.
- **One shared `AppDbContext`** rather than one per feature, so relationships and migrations stay in one place. Fine at this size; split only if features ever need separate databases.

## Order of work
The brief's core comes first (root CLAUDE.md, "Core first"): build `Issues/` (entities, database, endpoints, tests) before `Users/`, which only serves the auth extension.

## Open decisions
- How tests get a PostgreSQL instance (for example Testcontainers). Not set up yet. Until then the auth endpoints have no automated tests, only `TokenServiceTests`.
- How a reviewer gets `Jwt:SigningKey` and the connection string: `appsettings.Development.json` currently has neither, so a fresh clone fails at startup until both are in user secrets (or a throwaway development value is added there).
- `UseHttpsRedirection()` is still on. It breaks plain-HTTP calls from emulators and phones in Development.
- No CORS policy yet. Only needed if the app is run on Expo Web.
