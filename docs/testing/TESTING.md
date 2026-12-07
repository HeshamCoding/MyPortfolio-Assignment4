# Test results (Assignment 4)

All of these were run on the final code on Dec 7, 2026.

| Test suite | Tool | Result |
|---|---|---|
| Backend: API, auth, roles, JSON database | Node test runner (`npm test` in the root) | 13 / 13 passed |
| Frontend unit tests | Vitest + React Testing Library (`npm test` in `client/`) | 23 / 23 passed |
| Lint + production build | ESLint, Vite | 0 errors, build OK |
| End-to-end, production build in Chrome | Playwright (same steps as `client/cypress/e2e/portfolio.cy.js`) | 10 / 10 passed, 0 console errors |
| Performance | Lighthouse 13 (mobile) | 100 / 100 / 100 / 100 on Home, About, Projects, Education and Contact (see `docs/performance/`) |

## End-to-end recording

- `e2e-walkthrough.mp4`: 44-second recording of the full run (visitor → sign up → user → admin CRUD → admin panel → cleanup).
- `e2e-results.png`: the pass/fail list.
- `screenshots/`: screenshots taken during the run.

**About Cypress:** the Cypress tests (`client/cypress/`) are written and ready, but Cypress could not be downloaded in the environment used to prepare this, so the same steps were run with Playwright instead.
The Cypress tests run for real:

- in GitHub Actions on every push (`.github/workflows/ci.yml`, which saves the Cypress video as an artifact);
- on your own computer with `npm run cy:run` (headless + video) or `npm run cy:open`.
