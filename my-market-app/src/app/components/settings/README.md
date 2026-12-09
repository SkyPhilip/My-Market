# Settings

## Purpose

The `/settings` route shows the connected Alpaca account, allows adjustment of
application preferences, displays market holidays, and supports exporting or
restoring browser-stored application data.

## Entry points and dependencies

- [settings.component.ts](./settings.component.ts) loads account and calendar data, updates preferences, and imports/exports backup JSON.
- [settings.component.html](./settings.component.html) defines the settings, holiday, and backup controls.
- `AppSettingsService` owns preference values; `AlpacaService` supplies account and calendar data; `NotificationService` reports backup outcomes.

## Change notes

- The backup includes the fixed named watchlists, trailing stops, holdings history, app settings, and portfolio gain/loss history. Keep import and export keys aligned.
- Import reloads the page so root services re-read restored browser storage.
- See the [services guide](../../services/README.md) for shared state ownership and the [agent guide](../../../../.github/AGENTS.md) for validation.
