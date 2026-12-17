# Shared Services

## Purpose

Services under this folder own shared API access, browser-persisted state, and
domain logic used by routed pages. Keep cross-page behavior here rather than
duplicating it in page components.

## Key files

| Service | Responsibility |
|---|---|
| `alpaca.service.ts` | Alpaca API access for accounts, snapshots, calendar days, and bars |
| `auth.service.ts` | Authentication state and Alpaca credential handling |
| `app-settings.service.ts` | Application preference state and bounds |
| `watchlist.service.ts` | Named watchlists and persisted list state |
| `history.service.ts` | Sold-holding history and its persisted updates |
| `portfolio-gain-loss.service.ts` | Portfolio gain/loss history |
| `market-hours.service.ts` | Market-session and holiday status using the Alpaca calendar |
| `stock-picker.service.ts` | On-demand recommended-stock screening |
| `fmp.service.ts`, `finnhub.service.ts` | Financial Modeling Prep and Finnhub data access |
| `notification.service.ts` | Shared user notifications |
| `stop-monitor.service.ts` | Trailing-stop monitoring |
| `viewport.service.ts` | Phone-width (≤640px) detection shared by the header menu and watchlist tables |

## Boundaries and tests

- Components should call the service that owns the data or operation instead of duplicating persistence and API logic.
- Keep API transport in the corresponding provider service and UI-specific presentation in the page component.
- Market-session calculations use Eastern Time, calendar-provided holidays and early closes, and a weekday fallback when calendar data is unavailable. See [market-hours.service.ts](./market-hours.service.ts) and its [spec](./market-hours.service.spec.ts) before changing these rules.
- Use the focused service spec when available. The [agent guide](../../../.github/AGENTS.md) lists the repository test and build commands.

## Related documentation

- [Application overview](../../../README.md)
- [Agent guide](../../../.github/AGENTS.md)
- [Page guides](../components/)
