# Login

## Purpose

The `/login` route validates Alpaca API credentials and navigates to the
dashboard after successful authentication.

## Entry points and dependencies

- [login.component.ts](./login.component.ts) submits credentials through `AuthService` and exposes request state to the view.
- [login.component.html](./login.component.html) contains the credential form and loading/error states.
- [login.component.spec.ts](./login.component.spec.ts) covers successful login, credential errors, and request state.
- The route is declared in [app.routes.ts](../../app.routes.ts).

## Change notes

- Keep credential handling in `AuthService`; the component should not implement a second authentication path.
- Do not include real credentials in examples, tests, or documentation.
- Run the focused login spec and build as described in the [agent guide](../../../../.github/AGENTS.md).
