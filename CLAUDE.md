# Playwright test rules

## Stack and layout
- TypeScript with Playwright Test (`@playwright/test`).
- UI tests for https://the-internet.herokuapp.com go in `tests/ui/` and run in the `chromium` and `webkit` projects. Page objects go in `pages/`.
- API tests for https://dummyjson.com go in `tests/api/` and run only in the `api` project (no browser). Shared helpers are in `tests/support/dummyJsonApi.ts`.
- Each project sets its own `baseURL` in `playwright.config.ts`. Use relative paths: `page.goto('/login')`, `request.get('/products/1')`.

## Locators
1. the-internet has no `data-test` attributes, so prefer `page.getByRole(...)` with an accessible name, or `getByLabel(...)`.
2. Use a short `#id` locator only when an element has no role or label, and add a comment saying why.
3. Never use long CSS or XPath chains.

## Waiting
- Never use `page.waitForTimeout()` or any fixed sleep.
- Rely on auto-waiting and web-first assertions. For slow pages (e.g. Dynamic Loading), pass a longer `timeout` to the assertion.

## Assertions
- Every test must have meaningful `expect()` assertions that check the behaviour under test.
- Never weaken, loosen or delete an assertion to make a test pass. If a test fails, find out why.
- Don't put `expect()` inside event handlers (e.g. `page.on('dialog')`): record what happened and assert in the test body.

## Independence
- Each test must be independent and pass when run alone or in any order. No shared state between tests.

## API tests
- Check the status AND the body of every response.
- The demo credentials are defined only in `tests/support/dummyjson-credentials.json`; never copy them elsewhere.
- DummyJSON writes are simulated (see `docs/api-notes.md`): assert on the response, never on a later read of the "created" item.
- Use `buildProduct()` for unique test data.
- Mark clear bugs with `test.fail()` and a comment linking to the entry in `docs/api-notes.md`.

## Before finishing any change
- Run `npm run typecheck` and `npx playwright test`.
- Report the results honestly: passes, failures and anything skipped, with the failing output.
