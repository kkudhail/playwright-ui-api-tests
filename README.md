# Playwright UI and API tests

Playwright Test (TypeScript) suite with:

- **UI tests** for three examples on [the-internet.herokuapp.com](https://the-internet.herokuapp.com), run in Chromium and WebKit.
- **API tests** for [DummyJSON](https://dummyjson.com), run with Playwright's `request` fixture (no browser).

## What's covered

### UI (`tests/ui/`)

| Example | Spec | What it shows |
|---|---|---|
| [Form Authentication](https://the-internet.herokuapp.com/login) | `login.spec.ts` | Page object (`pages/LoginPage.ts`), valid and invalid logins, logout, and the secure area locking after logout |
| [Dynamic Loading](https://the-internet.herokuapp.com/dynamic_loading) | `dynamic-loading.spec.ts` | Waiting for a 5-second load with web-first assertions instead of sleeps, for a hidden element and one added to the DOM later |
| [JavaScript Alerts](https://the-internet.herokuapp.com/javascript_alerts) | `javascript-alerts.spec.ts` | Handling native `alert`, `confirm` and `prompt` dialogs: accept, dismiss, and typing into a prompt |

### API (`tests/api/`)

| Spec | What it shows |
|---|---|
| `products.spec.ts` | Get by id, 404 for an unknown id, pagination (`limit`/`skip`), field selection, search, category filter, and simulated add/update/delete |
| `auth.spec.ts` | Login success and failure, using the access token on `/auth/me`, and 401 without a token |

API behaviour, including the fact that DummyJSON writes aren't stored, is written up in [`docs/api-notes.md`](docs/api-notes.md).

## Running

```bash
npm ci
npx playwright install --with-deps chromium webkit

npm test             # everything
npm run test:ui      # the-internet, Chromium + WebKit
npm run test:api     # DummyJSON only
npm run typecheck
npx playwright show-report
```

CI runs the type check and the full suite on every push and pull request to `main` (`.github/workflows/playwright.yml`).

## Layout

```
pages/            page objects
tests/ui/         the-internet UI tests
tests/api/        DummyJSON API tests
tests/support/    API helpers and demo credentials
docs/             API notes
```
