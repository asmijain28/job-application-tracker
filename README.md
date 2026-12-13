# Job Application Tracker

[![CI](https://github.com/asmijain28/job-application-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/asmijain28/job-application-tracker/actions/workflows/ci.yml)

A full-stack **MERN** web app that helps students and job seekers keep track of every job they apply to: where they applied, for which role, and what stage each application is at.

> **The problem:** when you apply to many companies at once, it is easy to lose track of which ones replied, which have interviews coming up and which have deadlines. Spreadsheets work, but they are clumsy to filter and easy to forget. This app keeps everything in one place, with a dashboard that shows where you stand at a glance.

![Dashboard](docs/screenshots/dashboard.png)

### Quick start (needs only Docker)

```bash
git clone https://github.com/asmijain28/job-application-tracker.git
cd job-application-tracker
docker compose up --build
```

Open **http://localhost:8081**, create an account and add your first application. To run it without Docker, see [Setup and installation](#setup-and-installation).

---

## Table of contents
1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture](#architecture)
4. [Setup and installation](#setup-and-installation)
5. [Running the app](#running-the-app)
6. [API reference](#api-reference)
7. [Testing](#testing)
8. [Screenshots](#screenshots)
9. [AI development experience (Code0)](#ai-development-experience-code0)
10. [Known limitations](#known-limitations)

---

## Features

**Accounts**
- Register and log in with email and password
- Passwords are hashed with bcrypt and never returned by the API
- Login sessions use JWT tokens; the session is restored after a page reload
- Expired or invalid tokens automatically send the user back to the login page

**Job applications**
- Add, view, edit and delete applications (company, role, status, date applied, location, job link, notes)
- Four statuses: **Applied**, **Interview**, **Offer**, **Rejected**, each shown as a coloured badge
- Dashboard cards with the count for each status (click a card to filter by it)
- Search by company or role, with the search waiting until you stop typing
- Sort by date applied or company name
- Confirmation before deleting

**Quality**
- Validation on both sides: instant feedback in the browser, with the API as the final check
- Field-level error messages under each input
- Loading states, error messages, a 404 page, and a layout that works on mobile
- Each user can only ever see and change their own applications

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 7, Axios, Vite, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Testing | Jest + Supertest (API integration tests), Playwright (browser workflow checks) |
| AI tool | Code0 VS Code extension |

---

## Architecture

```
┌──────────────────────┐   HTTP + JSON    ┌──────────────────────────┐   Mongoose   ┌──────────────────┐
│   React (Vite)       │  /api/...        │   Express API            │  queries     │  MongoDB Atlas   │
│   localhost:5173     │ ───────────────► │   localhost:5000         │ ───────────► │  users           │
│                      │ ◄─────────────── │                          │ ◄─────────── │  applications    │
│ pages → api/ (Axios) │  Bearer token    │ routes → validate → auth │              │                  │
│ AuthContext (user)   │                  │ → controllers → models   │              │                  │
└──────────────────────┘                  └──────────────────────────┘              └──────────────────┘
```

**How a request flows through the backend**, for example `PUT /api/applications/:id`:
1. **Route** (`routes/applicationRoutes.js`) matches the URL.
2. **`protect`** (`middleware/auth.js`) checks the JWT and loads the user into `req.user`.
3. **`validateApplicationUpdate`** (`middleware/validate.js`) rejects bad input with a `400` and field-level details.
4. **Controller** (`controllers/applicationController.js`) finds the application *owned by this user*, updates only the allowed fields, and saves it.
5. Any error thrown along the way reaches the **central error handler** (`middleware/errorHandler.js`), which always answers in the same shape: `{ success: false, message, details? }`.

### Folder structure
```
job-application-tracker/
├── server/                      # Express + MongoDB API
│   ├── src/
│   │   ├── config/              # env settings (fail fast if missing), DB connection
│   │   ├── models/              # User, Application (Mongoose schemas)
│   │   ├── middleware/          # auth (JWT), validate, errorHandler, notFound
│   │   ├── controllers/         # authController, applicationController
│   │   ├── routes/              # /api/auth, /api/applications
│   │   ├── utils/               # ApiError, token helpers
│   │   ├── app.js               # builds the Express app (imported by tests)
│   │   └── server.js            # connects to MongoDB and starts listening
│   └── tests/                   # Jest + Supertest integration tests
├── client/                      # React frontend (Vite)
│   └── src/
│       ├── api/                 # Axios instance + interceptors, API functions
│       ├── context/             # AuthContext (logged-in user)
│       ├── components/          # Navbar, StatsCards, ApplicationList, StatusBadge, ...
│       ├── pages/               # Login, Register, Dashboard, ApplicationForm, NotFound
│       └── utils/               # error message + date helpers
├── docs/screenshots/
└── CODE0_LOG.md                 # detailed log of every Code0 task
```

### Key design decisions
- **`app.js` is separate from `server.js`**, so tests can load the app without opening a port or connecting to the real database.
- **Ownership is checked in every query** (`{ _id, user: req.user._id }`). Another user's application returns `404`, not `403`, so the API doesn't even confirm it exists.
- **Only allowed fields are saved** (`pickEditable`). A request cannot change the `user` field to move an application to another account.
- **Login gives the same error for a wrong email or a wrong password**, so the API never reveals which emails are registered.
- **Search text is escaped** before it is used in a regular expression, so input like `C++` cannot break the query.
- **One form page handles both add and edit.** If the URL contains an `:id`, it loads the existing application and saves with `PUT` instead of `POST`.

---

## Setup and installation

### Prerequisites
- [Node.js](https://nodejs.org/) 20 or newer
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (or MongoDB running locally)

### 1. Clone and install
```bash
git clone https://github.com/asmijain28/job-application-tracker.git
cd job-application-tracker
cd server && npm install
cd ../client && npm install
```

### 2. Set up MongoDB Atlas
1. Create a free **M0** cluster.
2. **Security → Database Access:** create a database user. A password with only letters and numbers avoids URL-encoding problems.
3. **Security → Network Access:** add your IP address, or `0.0.0.0/0` for development.
4. **Connect → Drivers:** copy the connection string.

### 3. Configure environment variables
Copy `server/.env.example` to `server/.env` and fill it in:
```env
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/job-tracker?retryWrites=true&w=majority
JWT_SECRET=a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
> The tests need no database setup: they start a throwaway in-memory MongoDB. To run them against your own database instead, set `MONGO_URI_TEST`. ⚠️ It must point to a **separate database** (e.g. `job-tracker-test`), because the tests delete everything in it on each run.

The client needs no `.env` for local development: Vite forwards `/api` requests to `localhost:5000`.

---

## Running the app

Use two terminals.

**Terminal 1: backend**
```bash
cd server
npm run dev
```
→ `MongoDB connected` and `Server running on http://localhost:5000`

**Terminal 2: frontend**
```bash
cd client
npm run dev
```
→ Open **http://localhost:5173**, create an account, and start adding applications.

### Or run everything with Docker (one command)

With Docker installed, this starts MongoDB, the API and the built frontend (served by nginx, which also forwards `/api` to the API):

```bash
docker compose up --build
```

Open **http://localhost:8081** (CloudLedger uses 8080, so both can run at once). Outside local use, set a real secret first: `JWT_SECRET=$(openssl rand -hex 48) docker compose up --build`.

---

## API reference

All responses are JSON. Errors always look like `{ "success": false, "message": "...", "details": [{ "field", "message" }] }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | Health check |
| POST | `/api/auth/register` | – | Create an account → `{ user, token }` |
| POST | `/api/auth/login` | – | Log in → `{ user, token }` |
| GET | `/api/auth/me` | ✔ | The logged-in user |
| GET | `/api/applications?status=&search=&sort=` | ✔ | List your applications (filter, search, sort) |
| GET | `/api/applications/stats` | ✔ | `{ total, byStatus: { Applied, Interview, Offer, Rejected } }` |
| GET | `/api/applications/:id` | ✔ | One application |
| POST | `/api/applications` | ✔ | Create (`company` and `role` required) |
| PUT | `/api/applications/:id` | ✔ | Update any fields (at least one) |
| DELETE | `/api/applications/:id` | ✔ | Delete |

Protected routes need the header `Authorization: Bearer <token>`.

**Status codes used:** `200` OK · `201` created · `400` validation error or invalid id · `401` not logged in, bad credentials, or invalid/expired token · `404` not found (or not yours) · `409` email already registered · `500` unexpected error (the message is hidden in production).

---

## Testing

### API integration tests: 21 tests, all passing
```bash
cd server
npm test
```
The tests run against the real Express app and a real MongoDB: by default a throwaway in-memory server ([`mongodb-memory-server`](https://github.com/typegoose/mongodb-memory-server), started in `tests/globalSetup.js`), or your own database if `MONGO_URI_TEST` is set. The first run downloads the MongoDB binary. Every push and pull request also runs the tests, the frontend build and a Docker build in [GitHub Actions](.github/workflows/ci.yml). They cover:

| Area | What is tested |
|---|---|
| Register | Success, password stored hashed, password never returned, email lowercased, field-level validation errors, request with no body returns 400 (not 500), duplicate email returns 409 |
| Login | Correct credentials; wrong password and unknown email give the **same** 401 message |
| Tokens | Missing, malformed and **expired** tokens are rejected with 401 |
| Applications | Login required; create with default status and trimmed text; validation of required fields and status; the `user` field cannot be overridden |
| Data isolation | Users only see their own applications; another user's application returns 404 for both read and delete |
| Queries | Filter by status, search by company or role, special characters like `C++`, invalid status filter returns 400 |
| Update / delete | Partial update keeps the other fields; blanking `company` or `appliedDate`, or sending an empty body, returns 400; deleted items return 404 |
| Stats | Correct counts per status, including zeros |

### End-to-end browser checks
During development, every user workflow was run in a real browser, both by hand and with a Playwright script (not included in the repo): redirect when logged out, register validation, empty state, form validation (including errors clearing as you type), adding 5 applications, stats, filter, search, sort, edit, delete with confirmation, session restore after reload, an invalid token sending you to login, wrong-password message, the 404 page, and the mobile layout. There were **no JavaScript errors** in the console.

### Bugs found and fixed during development
| Bug | How it was found | Fix |
|---|---|---|
| A request with no JSON body crashed validation with a 500 | Code review of Code0's output | Default `req.body` to `{}`; test added |
| An update with `company: ""` passed validation and would blank the field | Code review of Code0's output | Present-but-empty fields are rejected on update; test added |
| Form error messages stayed visible after the user fixed the field | Reviewing the screenshots | Clear a field's error as soon as it is edited |
| StatusBadge drafts with syntax errors, and a CSS rewrite that silently dropped rules | Reviewing Code0's proposed edits | Rejected; see [CODE0_LOG.md](CODE0_LOG.md) |
| An update with an empty `appliedDate` silently wiped the saved date (Mongoose stores `""` as `null`) | Checking the claims in Code0's code review | Empty dates are rejected with a 400; regression test added |

---

## Screenshots

| Dashboard | Add / edit application |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Add application](docs/screenshots/add-application.png) |

| Validation errors | Login error | Mobile |
|---|---|---|
| ![Register validation](docs/screenshots/register-validation.png) | ![Login error](docs/screenshots/login-error.png) | ![Mobile](docs/screenshots/mobile-login.png) |

---

## AI development experience (Code0)

I used the **Code0 VS Code extension** (connected to OpenRouter's free models) throughout the project for generating code, explaining existing code and writing tests. My rule was to **treat every Code0 suggestion as a draft to review, not as finished code**: I read each change before allowing it, compared it with the rest of the codebase, ran the tests and checked the result in the browser.

**What worked well:** Code0 was fast at producing a first version of repetitive code such as validators and component structure, and good at tracing a flow across several files to explain it.

**What needed care:**
- Its output often had **subtle bugs** that only showed up on careful review, such as a crash on an empty request body, or syntax errors from mixing `&&` with `??`.
- It sometimes **ignored parts of the prompt** and needed a second, more specific prompt.
- On Windows, its file edits sometimes **looped**, re-proposing the same change without saving it, and it tried Linux-only commands (`head`, `od`). I learned to stop it and apply the change myself.
- Once it proposed **rewriting a whole CSS file from memory**, which silently dropped existing rules. Reviewing the diff caught it.
- As a reviewer, it **overstated severity and made confident but wrong claims**, while missing a real bug. Checking each claim against the code and tests was essential.

### Tasks where I used Code0

Full details, including the prompts and each issue found, are in **[CODE0_LOG.md](CODE0_LOG.md)**.

| # | Task | How Code0 helped | What I verified or fixed | Outcome |
|---|---|---|---|---|
| 1 | **Input validation middleware** (`server/src/middleware/validate.js`) | Generated 4 validators (register, login, create/update application) with shared field logic and error collection | Found 2 bugs: a missing body caused a 500, and an update could blank required fields. Had Code0 fix both and reviewed the fix | Clean `400` responses with field-level details; both bugs now covered by tests |
| 2 | **Understanding the auth flow + expired-token test** | Explained the login → JWT → protected-route flow across 3 files | Corrected its explanation (account-enumeration protection ≠ brute-force protection; the reason email lookup works). Its edit looped on Windows, so I wrote the test myself and confirmed it fails for the right reason | New expired-token test passing |
| 3 | **StatusBadge React component** (`client/src/components/StatusBadge.jsx`) | Built the component and its colour mapping, reusing the shared `STATUSES` constant | Rejected 2 drafts (syntax errors, ignored instructions) and a CSS rewrite that dropped existing rules; wired the component in manually when the edit looped | Coloured status badges, verified in the browser |
| 4 | **Code review of the application controller** | Reviewed the controller with the validator, error handler and model; confirmed the ownership and mass-assignment protections | Checked all 7 claims against the code and tests: rejected 5 as false or not real issues (one "critical security issue" was a mislabelled performance point; two were factually wrong). Found a **real bug it missed**: an empty `appliedDate` silently wiped the date | Bug fixed with a regression test; 21/21 tests passing |

---

## Known limitations

- **No rate limiting** on login, so password guessing is not throttled. A production version would add `express-rate-limit`.
- **No pagination**: all of a user's applications load at once, which is fine for hundreds but not for very large numbers.
- **No password reset or email verification.**
- **The JWT is stored in `localStorage`.** That is simple, but readable by any script on the page if an XSS bug existed; an `httpOnly` cookie would be safer.
- **No refresh tokens**: when the token expires (7 days), the user logs in again.
- **Client-side validation repeats a few server rules** (required fields, link format). The server remains the source of truth.
- **Not deployed**: the app runs locally, either with `npm run dev` or with one command, `docker compose up --build` (see [Running the app](#running-the-app)). Hosting it would need the API on a service such as Render and the frontend on one such as Vercel, with `VITE_API_URL` and `CLIENT_URL` set.
- **No frontend unit tests**: the UI was tested with end-to-end browser checks rather than component tests.
