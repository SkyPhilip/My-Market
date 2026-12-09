# Watch Lists

## Purpose

The `/watch-lists` route displays the app's fixed watchlists and lets users
refresh Recommended Picks through an on-demand stock-quality screen.

## Entry points and dependencies

- [watch-lists.component.ts](./watch-lists.component.ts) runs the picker and replaces Recommended Picks when results are available.
- [watch-lists.component.html](./watch-lists.component.html) composes the page and its list controls.
- The reusable [watchlist component](../watchlist/) renders and manages individual lists.
- `WatchlistService` owns list state, `StockPickerService` finds recommendations, and `NotificationService` reports refresh outcomes.

## Change notes

- A refresh with no qualifying picks keeps the existing recommendations.
- The page tracks the last successful refresh in browser storage.
- Fixed list names and persistence details are documented in the [services guide](../../services/README.md). Use the [agent guide](../../../../.github/AGENTS.md) for validation.
