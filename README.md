# MyPortfolio – COMP229 Assignment 4

Hesham Aryan's full-stack portfolio (MERN).

- **Assignment 1:** React + Vite frontend, in `client/`
- **Assignment 2:** Node.js + Express REST API with JWT authentication (originally MongoDB)
- **Assignment 3:** the frontend is connected to the API. It has Sign Up/Sign In, user roles (admin and user), a Contact form that saves to the database, and admin CRUD for projects, qualifications, contacts and users.
- **Assignment 4:** unit tests (Vitest), E2E tests (Cypress, including an AI `cy.prompt` test), performance optimization (Lighthouse 100s), deployment to Render, and CI/CD with GitHub Actions.

**Live site:** _add your Render URL here_

## Folder structure

```
MyPortfolio/
├── client/                  React + Vite frontend (Assignment 1, unchanged except the "dev" script)
├── server/
│   ├── config/config.js     reads settings from .env
│   ├── express.js           Express app: middleware, routes, error handling
│   ├── helpers/dbErrorHandler.js
│   ├── db/                  JSON-file database (store.js), validation (schema.js), model helper
│   ├── models/              contact, project, qualification, user
│   ├── tests/               backend tests (node:test)
│   ├── controllers/         CRUD logic + auth (signin, signout, requireSignin)
│   └── routes/              /api/contacts, /api/projects, /api/qualifications, /api/users, /auth
├── client/cypress/          Cypress E2E tests (e2e/portfolio.cy.js, e2e/ai/portfolio-ai.cy.js)
├── docs/performance/        Lighthouse before/after reports + PERFORMANCE.md
├── .github/workflows/ci.yml CI/CD pipeline (GitHub Actions)
├── render.yaml              Render deployment settings
├── postman/                 Postman collection for testing every endpoint
├── server.js                loads the database, creates the admin, starts the server
├── .env.example             template for your secrets (copy to .env)
└── package.json             backend dependencies
```

## Setup (macOS)

```bash
cd MyPortfolio
npm install                 # backend packages
cd client && npm install    # frontend packages
cd ..
cp .env.example .env        # then open .env and fill in your values
```

`.env` values:

| Key | Value |
|---|---|
| `PORT` | `3000` |
| `JWT_SECRET` | A long random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Your admin account details |

The admin account is created automatically every time the server starts, using `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It is saved with `role: "admin"`. Anyone else who signs up gets `role: "user"`.

## Run

```bash
cd client
npm run dev          # starts the React app (5173) and the API (3000) together
```

Other options: `node server.js` (backend only, run from the root), or `npm run dev:client` in `client/` (frontend only).

## Testing (Assignment 4)

Backend, from the project root:

| Command | What it does |
|---|---|
| `npm test` | Backend tests (Node's built-in test runner): 13 tests covering the API, auth, roles and the JSON database |

Frontend, from `client/`:

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest + React Testing Library): 23 tests in 6 files |
| `npm run cy:open` | Cypress E2E tests in the Cypress app, so you can watch them run. Start the app first with `npm run dev`. |
| `npm run cy:run` | Cypress headless. Records a video to `client/cypress/videos/`. |
| `npm run cy:ai` | Opens Cypress with the AI test (`cy.prompt`). Requires a free Cypress Cloud login. |

To run the Cypress tests against the deployed site:
`CYPRESS_BASE_URL=https://your-app.onrender.com npm run cy:run`

## Database (Assignment 4: no MongoDB)

With my professor's approval, Assignment 4 does not use MongoDB. A small JSON-file database (`server/db/store.js`) replaces it:

- It has the same collections (`contacts`, `projects`, `qualifications`, `users`), the same validation rules and the same API responses, so the React app did not need to change.
- Records get 24-character `_id`s, like MongoDB.
- Data is saved to `server/data/portfolio.json`, which is git-ignored. Set `DATA_FILE=memory` to keep it in memory only (used by the tests).
- On Render's free plan the server disk is temporary, so live demo data resets when the service restarts. The admin account is re-created automatically each time.

## Deployment (Assignment 4)

One Render web service runs Express, which serves both the API and the built React app.
Settings are in `render.yaml`. In production the API welcome message is at `/api` and the health check is at `/api/health`.

## CI/CD (Assignment 4)

On every push or pull request to `main`, `.github/workflows/ci.yml` runs:

1. Lint, unit tests and build
2. Cypress E2E tests against the production build, with the video saved as an artifact

Render deploys `main` automatically, but only after those checks pass (`autoDeployTrigger: checksPass`).

## User roles

| Who | Can do |
|---|---|
| Visitor (not signed in) | View all pages, send the Contact form, sign up |
| User (`role: "user"`) | Everything a visitor can, while signed in. Read-only. |
| Admin (`role: "admin"`) | Add, edit and delete projects (Projects page) and qualifications (Education page). Manage contact messages and users (Admin page). |

## Frontend structure (Assignment 3)

```
client/src/
├── api/api.js               all fetch calls to the backend
├── context/                 AuthProvider (sign-in state), useAuth hook
├── hooks/useCrudList.js     loads a list and keeps it in sync after add/edit/delete
├── components/              Navbar, PrivateRoute, ItemForm, AdminToolbar
├── utils/dates.js           date formatting
└── pages/                   Home, About, Projects, Education, Services, Contact, Signin, Signup, Admin
```

## API

Database: **Portfolio**. Collections: **contacts, projects, qualifications, users**

| Resource | GET all | GET :id | POST | PUT :id | DELETE :id | DELETE all |
|---|---|---|---|---|---|---|
| `/api/contacts` | admin | admin | public (Contact form) | admin | admin | admin |
| `/api/projects` | public | public | admin | admin | admin | admin |
| `/api/qualifications` | public | public | admin | admin | admin | admin |
| `/api/users` | admin | owner/admin | public (sign up) | owner/admin | owner/admin | admin |

Authentication:

| Method | URL | Action |
|---|---|---|
| POST | `/auth/signin` | `{ email, password }` returns a JWT and also sets the `t` cookie |
| GET | `/auth/signout` | clears the `t` cookie |

To call a protected route, send the header `Authorization: Bearer <token>`.
`401` means you are not signed in. `403` means you are signed in but not allowed.

## Security notes

- Passwords are hashed with bcrypt and never returned in responses.
- Secrets live in `.env`, which is git-ignored.
- Invalid IDs return `400`, missing records return `404`, and validation errors return `400`.
- JWTs expire after 1 day. Sign-out clears the cookie and the token stored in the browser.
- Roles are checked on the server. Hiding buttons in React is only for convenience.
- Sign-up ignores any `role` value sent, so nobody can make themselves admin.
