# Charging Station Maintenance

## Next steps
- **Delta sync for the issue list.** Today the app polls: `GET /issues?direction=newer&cursor=<newest id>` picks up newly created issues, and a refetch on focus or pull-to-refresh reloads the loaded pages, so edits and deletes by other users show up on the next refresh. The next step is a `changedSince` cursor on `(updated_at, id)` that returns created and edited issues plus tombstones for deleted ones, with a small overlap window for clock skew; the app merges by id and applies its filters to the changed rows. Real-time push (SignalR) can come after that.
- **Client-generated issue ids,** so a create that's retried after a dropped connection can't create a duplicate.
- **Refresh tokens and revocation.** Today one access token lasts a shift (8 hours).
- **A monitoring endpoint** that lets charger monitoring create `AutoDetected` issues without a signed-in user.
- **Issue permissions,** e.g. who may delete or reassign an issue.
- **Restoring deleted issues** (they're soft-deleted already).
- **Sort options** for the list. It's sorted newest first today, by id.
