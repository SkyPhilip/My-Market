# Money Flow

## Purpose

The `/money-flow` route summarizes current sector activity, displays the
strongest and weakest tracked stocks, reconstructs historical sector rankings,
and offers an on-demand average-breakout scan.

## Entry points and dependencies

- [money-flow.component.ts](./money-flow.component.ts) fetches snapshots and daily bars, computes sector scores and rankings, and runs breakout analysis.
- [money-flow.component.html](./money-flow.component.html) defines the live summary, ranking history, score definition, and scan controls.
- [money-flow.component.spec.ts](./money-flow.component.spec.ts) covers historical ranking, missing data, score explanation, and breakout behavior.
- `AlpacaService` supplies snapshots and bars, `FmpService` supplies company names, and `WatchlistService` supports adding symbols.

## Change notes

- Flow Score is an inferred rotation indicator, not measured cash flow. Its formula and user-facing explanation must stay aligned.
- Historical rankings use completed sessions and exclude the current New York date.
- The longer breakout scan is user-triggered; do not make it part of normal initialization without revisiting its data-fetch cost.
- See the [services guide](../../services/README.md) and [agent guide](../../../../.github/AGENTS.md) for shared boundaries and validation.
