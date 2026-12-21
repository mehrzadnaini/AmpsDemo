# Backend

ASP.NET Core Web API on .NET 10, with EF Core and PostgreSQL.

## Architecture
- Modular monolith: one API, one database, one deployment
- Organized by feature: `Issues`, `Users`, `Devices`, `Auth`
- Layers inside each feature: controller → service → database
- Features talk only through interfaces, so one can be split out later

### Advantages
- Simple to run, deploy and test
- One transaction across tables (an issue and its history save together)
- Code for each feature in one place

### Drawbacks
- Features can't scale or deploy separately
- One shared database is the main bottleneck
- Feature boundaries aren't enforced by tools yet

## Authentication
- JWT access token, valid 8 hours
- Role in the token: `Admin` or `Technician`
- Restricted by default: every endpoint requires login, except login itself

## Authorization
- Checked in the service layer, from the user and role in the token
- Role-based: an admin can see, edit and delete every issue

## Communication
- REST API over HTTP with JSON, versioned in the path (`/api/v1`)
- OpenAPI document; the app's client is generated from it
- Cursor-based pagination for the issue list (`next_cursor`), so pages stay stable as new issues arrive
- The app polls every 15 seconds for new issues; no real-time push yet

## Services
- `Issues/`: issues, their history, filters and paging
- `Users/`: users and roles
- `Devices/`: stations and chargers

## Observability
- Logs go to the console

## Caching
- No cache on the server; the app caches responses on the phone

## Conventions
- Feature folders are plural (`Issues/`), entities singular (`Issue`); namespaces follow folders
- One way inside a feature: controller → service → database; controllers never touch the database
- Features talk only through interfaces; each registers itself with `Add<Feature>Feature()`
- DTOs in and out, never entities
- Every route under `/api/v1`, REST resources (`GET`, `POST`, `PUT`, `DELETE`)
- snake_case in the API and the database, PascalCase in C#
- Errors as ProblemDetails with a stable code (`ISSUE_NOT_FOUND`), never renamed
- Async all the way, with a `CancellationToken`; times in UTC, from `TimeProvider`
- Minimal comments: only the *why*

## Not covered
### Authentication
- Register and user management
- Refresh tokens and revocation
- Server-side logout
- Password reset and change
- SSO and two-factor sign-in

### Authorization
- Access per organization, station or device
- Roles as sets of permissions, managed as data
- Allowed actions returned with each issue (`can_edit`, `can_delete`)

### Issues
- **Delta sync for the issue list**
  - Today: polling picks up only new issues; edits and deletes by others show only after a refresh
  - Fix: a `changed_since` cursor on `(updated_at, id)`
  - Returns created and edited issues, plus tombstones (ids only) for deleted ones
  - A small overlap window, so no change is missed when clocks differ
  - The app merges by id and applies its filters to the changed rows
  - Needs an index on `(updated_at, id)`; real-time push (SignalR) can come after
- Restoring deleted issues (admin)
- Sort options for the list (today newest first, by id)

### Services
- Stations and devices endpoints
- Users endpoints (e.g. to pick an assignee)
- Changing the assignee from the app
- Cities and device models as data, not enums

### Observability
- Recording errors in one place (e.g. Sentry)
- Health check endpoint
- Monitoring and alerts

### Caching
- Cache layer (e.g. Redis) for data read often and changed rarely, such as stations

### Rate limiting
- Limit requests per user or IP, strictest on login (ASP.NET Core's built-in rate limiter)

## Suggestions
- Event-driven side services behind a message bus; the core API publishes events (issue created, assigned, updated)
- Notifications service: push, email and SMS
- Realtime service: SignalR for live history and list updates
- Reports service: counts and CSV export
- Charger data service: creates issues from charger faults (OCPP)
- Outbox pattern, so no event is lost
