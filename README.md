# MyPortfolio – COMP229 Assignment 2

Hesham Aryan's full-stack portfolio (MERN).

- **Assignment 1:** React + Vite frontend, in `client/`
- **Assignment 2:** Node.js + Express + MongoDB REST API with JWT authentication
- **Assignment 3:** the frontend is connected to the API. It has Sign Up/Sign In, user roles (admin and user), a Contact form that saves to MongoDB, and admin CRUD for projects, qualifications, contacts and users.

## Folder structure

```
MyPortfolio/
├── client/                  React + Vite frontend (Assignment 1, unchanged except the "dev" script)
├── server/
│   ├── config/config.js     reads settings from .env
│   ├── express.js           Express app: middleware, routes, error handling
│   ├── helpers/dbErrorHandler.js
│   ├── models/              contact, project, qualification, user (Mongoose)
│   ├── controllers/         CRUD logic + auth (signin, signout, requireSignin)
│   └── routes/              /api/contacts, /api/projects, /api/qualifications, /api/users, /auth
├── postman/                 Postman collection for testing every endpoint
├── server.js                starts the server and connects to MongoDB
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
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A long random string: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Your admin account details |

Create the admin account in MongoDB (run once, from the project root):

```bash
npm run seed:admin
```

This saves the admin user in the `users` collection with `role: "admin"`. Anyone else who signs up gets `role: "user"`.

## Run

```bash
cd client
npm run dev          # starts the React app (5173) and the API (3000) together
```

Other options: `node server.js` (backend only, run from the root), or `npm run dev:client` in `client/` (frontend only).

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
