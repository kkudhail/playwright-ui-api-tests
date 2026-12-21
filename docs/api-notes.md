# DummyJSON API notes

What the API at https://dummyjson.com actually does, checked by hand with `curl` on 2026-12-21 and covered by `tests/api/`.

## 1. Data and writes

- Reads come from fixed seed data (194 products at the time of writing). IDs such as `/products/1` are stable, so read tests may use them. That's different from a shared sandbox that resets.
- **Writes are simulated.** `POST /products/add` returns `201` with a new `id` (e.g. 195), but `GET /products/195` then returns `404`. `PUT` and `DELETE` return the changed object (`DELETE` adds `isDeleted: true` and `deletedOn`) without changing anything on the server. So write tests check only the response, and there's nothing to clean up.

## 2. Responses

| Request | Status | Body |
|---|---|---|
| `GET /products/1` | 200 | product object |
| `GET /products/999999` | 404 | `{"message":"Product with id '999999' not found"}` |
| `GET /products?limit=&skip=&select=` | 200 | `{products, total, skip, limit}`; `select` returns only those fields plus `id` |
| `GET /products/search?q=` | 200 | same list shape |
| `POST /products/add` | **201** | the sent fields plus `id` |
| `PUT /products/1` | 200 | merged product |
| `DELETE /products/1` | 200 | product plus `isDeleted`, `deletedOn` |
| `POST /auth/login` (valid) | 200 | user fields, `accessToken` (JWT), `refreshToken` |
| `POST /auth/login` (bad password) | **400** | `{"message":"Invalid credentials"}` (400, not 401) |
| `GET /auth/me` with `Authorization: Bearer <token>` | 200 | the user |
| `GET /auth/me` without a token | 401 | `{"message":"Access Token is required"}` |

## 3. Demo credentials

The public demo user is defined only in `tests/support/dummyjson-credentials.json`.
