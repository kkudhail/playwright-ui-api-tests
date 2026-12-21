# Playwright test rules

## Stack and layout
- TypeScript with Playwright Test (`@playwright/test`).
- UI tests for https://the-internet.herokuapp.com go in `tests/ui/` and run in the `chromium` and `webkit` projects. Page objects go in `pages/`.
- API tests for https://dummyjson.com go in `tests/api/` and run only in the `api` project (no browser). Shared helpers are in `tests/support/dummyJsonApi.ts`.
- Each project sets its own `baseURL` in `playwright.config.ts`. Use relative paths: `page.goto('/login')`, `request.get('/products/1')`.

## Locators
Find elements by role or label first, then test IDs. CSS and XPath chains break when the layout changes.
1. Use `page.getByRole(...)` with an accessible name, or `page.getByLabel(...)`.
2. Then test IDs (`page.getByTestId(...)`) where a page has them. the-internet mostly doesn't.
3. Use a short `#id` locator only when an element has no role, label or test ID, and add a comment saying why.
4. Never use long CSS or XPath chains.

## Waiting
Never use fixed sleeps. Playwright waits automatically and its assertions retry, so tests are faster and less flaky.
- Never use `page.waitForTimeout()` or any fixed sleep.
- Rely on auto-waiting and web-first assertions. For slow pages (e.g. Dynamic Loading), pass a longer `timeout` to the assertion.

## Assertions
Never weaken a check to get a pass. Find out why it failed, and if it's a real bug, report it.
- Every test must have meaningful `expect()` assertions that check the behaviour under test.
- Never weaken, loosen or delete an assertion to make a test pass. If a test fails, find out why.
- If the cause is a real bug in the site or API, report it: write it up in `docs/` (API bugs in `docs/api-notes.md`), mark the test with `test.fail()` and a comment linking to that entry, and tell the user.
- Don't put `expect()` inside event handlers (e.g. `page.on('dialog')`): record what happened and assert in the test body.

## Independence
Every test sets up what it needs and passes alone or in any order. Otherwise one failure causes others.
- Each test must be independent and pass when run alone or in any order. No shared state between tests.
- Set up what a test needs in the test itself or in `beforeEach`/fixtures.

## API tests
- Check the status AND the body of every response. The status alone proves nothing: Restful Booker returns 200 even for a bad login.
- For DummyJSON `/auth/login`, check the body too: `accessToken` present on success, `{"message":"Invalid credentials"}` (status 400) on failure.
- The demo credentials are defined only in `tests/support/dummyjson-credentials.json`; never copy them elsewhere.
- DummyJSON writes are simulated (see `docs/api-notes.md`): assert on the response, never on a later read of the "created" item.
- Use `buildProduct()` for unique test data.
- Mark clear bugs with `test.fail()` and a comment linking to the entry in `docs/api-notes.md`.

## Before finishing any change
- Run `npm run typecheck` and `npx playwright test`.
- Report the results honestly: passes, failures and anything skipped, with the failing output.
