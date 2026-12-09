# Dashboard

## Purpose

The `/dashboard` route is the market overview. It presents DIA, SPY, and QQQ
market cards with price charts, selectable time ranges, moving averages, and
expandable top-holdings tables.

## Entry points and dependencies

- [dashboard.component.ts](./dashboard.component.ts) loads market summaries, charts, and expanded holdings.
- [dashboard.component.html](./dashboard.component.html) defines the card, chart, range, and holdings UI.
- The page uses `AlpacaService` for market data, `AppSettingsService` for moving-average preferences, and `WatchlistService` for adding symbols.
- Chart rendering is provided by the shared chart component in `../chart/`.

## Change notes

- The time ranges and optional range levels are page behavior; check the component and template before changing chart inputs.
- Top holdings are loaded on demand when expanded, with an explicit refresh action.
- There is no dashboard-specific spec yet. Use the repository test and build guidance in the [agent guide](../../../../.github/AGENTS.md).
