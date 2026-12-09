# Agent Guide

## Start Here

1. Use the Task Router to choose the smallest relevant guide.
2. Read that page or shared-services README before changing its code.
3. Inspect the component, related service, and nearby tests before editing.
4. Keep changes within the existing Angular standalone-component and service patterns.
5. Run the focused spec when one exists, then use the validation command below as needed.

## Task Router

| Task | Read first | Inspect | Validate |
|---|---|---|---|
| Dashboard or chart changes | [Dashboard guide](../src/app/components/dashboard/README.md) | Dashboard component, chart component, related services | `npm test -- --watch=false`; `npm run build` |
| Login or authentication | [Login guide](../src/app/components/login/README.md), [Services guide](../src/app/services/README.md) | Login component, auth service, login spec | `npm test -- --watch=false`; `npm run build` |
| Settings or data backup | [Settings guide](../src/app/components/settings/README.md), [Services guide](../src/app/services/README.md) | Settings component and the services it calls | `npm test -- --watch=false`; `npm run build` |
| Money Flow or breakout analysis | [Money Flow guide](../src/app/components/money-flow/README.md), [Services guide](../src/app/services/README.md) | Money Flow component, market data services, component spec | `npm test -- --watch=false`; `npm run build` |
| Watch lists or stock picks | [Watch Lists guide](../src/app/components/watch-lists/README.md), [Services guide](../src/app/services/README.md) | Watch Lists page, reusable watchlist component, picker and watchlist services | `npm test -- --watch=false`; `npm run build` |
| High Yield screen | [High Yield guide](../src/app/components/high-yield/README.md), [Services guide](../src/app/services/README.md) | High Yield component, FMP service | `npm test -- --watch=false`; `npm run build` |
| Holdings history | [History guide](../src/app/components/history/README.md), [Services guide](../src/app/services/README.md) | History component and HistoryService | `npm test -- --watch=false`; `npm run build` |
| Shared-service or market-hours change | [Services guide](../src/app/services/README.md) | Service implementation and its spec, if present | `npm test -- --watch=false`; `npm run build` |
| Documentation change | [Application README](../README.md), relevant page guide | Affected Markdown and linked files | Check internal links and factual claims |

## Repository Map

| Area | Purpose | Guidance |
|---|---|---|
| `src/app/components/` | Lazy-loaded routed pages and reusable UI components | [Page-guide index](../README.md) |
| `src/app/services/` | Shared API, state, and domain services | [Services guide](../src/app/services/README.md) |
| Application root | Project overview and page-guide index | [Application README](../README.md) |

## Global Constraints

- Preserve the established Angular standalone-component, signals, and dependency-injection patterns.
- Keep credentials, API keys, and other secrets out of source, tests, and documentation.
- Preserve existing user-data storage and import/export behavior unless the task explicitly changes it.
- Keep page-specific behavior in its page guide and cross-page service responsibilities in the services guide.
- Update the relevant guide when a change materially alters documented behavior or ownership.
- Do not infer market hours, financial calculations, or data-provider behavior; verify those rules in code and tests.
