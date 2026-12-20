# Charging Station Maintenance

## End-to-end check (optional)
With the API, Metro and the app running on an iOS simulator or Android emulator, `cd AmpsMobile && npm run test:e2e` runs the Maestro flows in `AmpsMobile/.maestro/`: list and filters, edit with the discard prompt, the delete reason sheet, and a technician's permissions. They change no data. Needs the [Maestro CLI](https://maestro.dev) (`brew install mobile-dev-inc/tap/maestro`).

## Next steps
- **Delta sync for the issue list.** Today the app polls: `GET /issues?direction=newer&cursor=<newest id>` picks up newly created issues, and a refetch on focus or pull-to-refresh reloads the loaded pages, so edits and deletes by other users show up on the next refresh. The next step is a `changedSince` cursor on `(updated_at, id)` that returns created and edited issues plus tombstones for deleted ones, with a small overlap window for clock skew; the app merges by id and applies its filters to the changed rows. Real-time push (SignalR) can come after that.
- **Client-generated issue ids,** so a create that's retried after a dropped connection can't create a duplicate.
- **Refresh tokens and revocation.** Today one access token lasts a shift (8 hours).
- **A monitoring endpoint** that lets charger monitoring create `AutoDetected` issues without a signed-in user.
- **Station-based permissions,** so a technician logs and sees issues only for the stations they work at. Today a technician sees the issues they reported or are assigned to, and needs no link to a station.
- **Restoring deleted issues** (they're soft-deleted already).
- **Sort options** for the list. It's sorted newest first today, by id.
- **Stations and devices endpoints.** The issue list filters by city and station, but the app reads the stations from a mock of the backend's seed data (`AmpsMobile/src/features/stations/service/mock/`), with the ids a fresh database gives them. A `GET /stations` (with their devices) replaces the mock with one line in the app's `_layout.tsx`, and makes the ids right for any database. It's also what a device filter and the New issue form need: the API already filters by `device_id`, but the app has no way to pick a device yet.
