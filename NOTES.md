# Notes

## Connecting this folder to GitHub

After creating the empty repo on GitHub:

```bash
git remote add origin https://github.com/kkudhail/playwright-ui-api-tests.git   # link the local repo to GitHub
git remote -v                                                                    # check the remote URL
git push -u origin main                                                          # push main and track origin/main
```

## JSON import type error
- The problem was the extra `with { type: 'json' }` on the line that imports the login details from `dummyjson-credentials.json`. It only works with the newer JavaScript module style, but `package.json` is set to `"type": "commonjs"`, the older style, so TypeScript rejected it (error TS2856).
- We fixed it by removing `with { type: 'json' }` from the import.
- The tests still passed because Playwright doesn't check types. It strips them out and runs the code. Only `npm run typecheck` looks for type errors.
- What I'd do on any new project: run `npm run typecheck` in CI before the tests, so a type error fails the build even if nobody remembers to check.
