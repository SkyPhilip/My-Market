# High Yield

## Purpose

The `/high-yield` route shows up to ten high-yield stocks drawn from the
tracked sector-symbol universe and lets users add a symbol to the Watch List.

## Entry points and dependencies

- [high-yield.component.ts](./high-yield.component.ts) reads cached results at startup and fetches fresh results only on user request.
- [high-yield.component.html](./high-yield.component.html) defines the results, loading/error states, and refresh action.
- `FmpService` provides the stock data; `WatchlistService` handles adding symbols.

## Change notes

- Do not trigger the full screening request automatically: it fetches a profile per tracked symbol.
- Cached results are stored under `high_yield_cache`; preserve the displayed timestamp and cache shape when changing persistence.
- See the [services guide](../../services/README.md) and [agent guide](../../../../.github/AGENTS.md) for shared responsibilities and validation.
