# General

## Task
Charging Station Maintenance: field technicians log issues found at EV charging stations from their phone and track them through to resolution.
- List maintenance issues in a table and view the details of any entry
- Filter issues, so technicians can narrow the list
- Create, view, update and delete issues (e.g. log a damaged connector on site, update it once repaired)
- Backend API and mobile app run together locally

## System
```mermaid
flowchart LR
  App["Mobile app<br/>React Native, Expo"] -- "REST /api/v1, JSON, JWT" --> API["API<br/>ASP.NET Core, .NET 10"]
  API -- "EF Core" --> DB[("PostgreSQL")]
```

## Docs
- [Database](1_database.md): structure, proposed changes, open questions
- [Backend](2_backend.md): architecture, auth, communication, conventions
- [Mobile app](3_mobile.md): architecture, design system, API, security, conventions
- [Tests](4_test.md): backend, mobile and end-to-end

## Needs to discuss
- **Soft delete:** a deleted issue is only marked as deleted, with a reason (e.g. duplicate, false alarm), so nothing is lost and its history stays for audit. Like a bank transaction, every record must stay traceable, so a delete made by mistake can be found and undone, and we always know who deleted an issue, when and why
- **Delta sync (not built yet):** today the app polls every 15 seconds and picks up only new issues, so edits and deletes by others show only after a refresh. The next step is a `changed_since` cursor on `(updated_at, id)` that returns created and edited issues plus tombstones for deleted ones; the app merges them by id. Real-time push (SignalR) can come after. Details in [2_backend.md](2_backend.md)
- **Access levels:** although the task only asks for create, view, update and delete, with no roles, I added access levels to make it closer to a real-world project. At admin level it is the same as the task: an admin sees, edits and deletes every issue. A technician sees every issue, edits the ones they reported or are assigned to, and deletes only the ones they reported
- **Issue history:** every change (status, edited fields with old and new values) is recorded with who and when, saved in the same transaction as the issue and never edited. The task doesn't ask for it, but it makes every issue traceable: we can see how it was handled and who changed what. The cost is size: it's the fastest-growing table, so it's the first one to partition or archive later
- **Cards and a table, with a switcher:** the task asks for a table, but a wide table doesn't fit a phone: columns get too narrow or need sideways scrolling, and a technician on site uses the app with one hand. So the list opens as cards with every key field (title, status, severity, category, station, date), and a Cards / Table switch shows the same list as a compact table with fixed column headers: the title, then three columns that each stack two values (station code over category, status over severity, shown as a coloured dot so only one badge sits in the cell, created over updated), so seven fields fit a phone's width. Both views share the search, filters, paging and pull-to-refresh, so switching never changes what is listed. The choice lives only in memory, so the list opens as cards each time; remembering it, or opening as a table on tablets, is a small later step. The table has no sideways scrolling on purpose: a sideways swipe competes with vertical scrolling, pull-to-refresh and tapping a row, and once scrolled the title is off screen, so the rows can't be told apart without a frozen first column. Stacking pairs of fields is what makes room for the title; the full station name is in the cards and on the details screen, and the description on the details screen. If more columns are needed later, landscape or a tablet can show them, because the columns already stretch to the screen width
- **Placeholders for discussion:** the Map tab and the QR code, Bluetooth and station record methods in New issue are marked "under construction" on purpose: they show where the product would go, to discuss at the interview. They do nothing and never block a core flow

## Other technical decisions
- **Cursor pagination and infinite scroll:** cursor-based pagination on the backend and infinite scroll on mobile; new issues arrive at the top while older ones load at the bottom, and page numbers would shift, causing duplicates or skipped issues
- **Conflict detection on edit (`xmin`):** optimistic concurrency against lost updates; if someone else changed the issue first, the save returns 409 instead of overwriting their change
- **Design system (amps-ui):** every UI library is wrapped in a base component, so screens look the same and a library can be replaced in one place
- **Documented API (OpenAPI):** the backend publishes an OpenAPI document and the app's client is generated from it, so both sides stay on the same page
- **UUIDv7 ids:** they are sorted by creation time, so the id itself works as the cursor; unlike numeric ids, they don't reveal how many issues exist
- **FlatList:** used for the issue list (wrapped as `BaseList`); it renders only the rows on screen, so long lists stay fast

## Time
- Task (list and details, filters, create, view, update and delete): about 6 hours
- Tests and debugging: about 2 hours
- Beyond the task (sign-in and access levels, design system, database structure, extra filters, history): about 7 hours
- Documentation: about 3 hours
- Total: about 18 hours
