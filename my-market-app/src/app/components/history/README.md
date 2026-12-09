# Holdings History

## Purpose

The `/history` route displays sold holdings, sorted newest first, with
gain/loss totals and per-platform summaries. Users can edit sale details,
remove individual records, or clear all history.

## Entry points and dependencies

- [history.component.ts](./history.component.ts) derives totals and display rows and delegates mutations to `HistoryService`.
- [history.component.html](./history.component.html) defines the history table and its inline editing and removal controls.
- [HistoryService](../../services/history.service.ts) owns the persisted history records.

## Change notes

- Sale price and sold date edits are delegated to the service so derived values and saved state stay consistent.
- Clearing all history requires explicit confirmation.
- See the [services guide](../../services/README.md) and [agent guide](../../../../.github/AGENTS.md) for shared responsibilities and validation.
