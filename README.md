# StartupHub (MERN Stack Prototype)

A prototype startup/investor network inspired by the feature set of **Wellfound**
(startup funding, hiring, investor connections) and **Crunchbase** (startup and
investor database). Built purely as a demo/portfolio project — not affiliated
with either company, and not connected to any real data.

## Stack

- **MongoDB** + **Mongoose** — data storage
- **Express** — REST API
- **React** (Vite) + **Tailwind CSS** — frontend
- **Node.js** — runtime
- **JWT** — authentication

## Features

- Email/password auth (register, login, JWT sessions)
- Startup profiles: create/edit/delete, industries, stage, funding raised, hiring status
- Investor profiles: firm type, check size, preferred stages, industries, portfolio
- Funding rounds: log a round against a startup, updates totals and investor portfolios
- Jobs: post roles under a startup, browse/filter/search, apply with a note
- Search + filters + pagination on startups, investors, and jobs
- Save/bookmark startups and jobs
- User dashboard and public profile pages
- Home page with a live "funding ticker" feed of recent rounds

## Project structure

```
startup-platform/
├── backend/
│   ├── config/db.js
│   ├── models/            # User, Startup, Investor, FundingRound, Job
│   ├── routes/            # auth, startups, investors, funding, jobs, users
│   ├── middleware/        # auth (JWT), error handling
│   ├── seed/seed.js       # demo data
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js       # axios instance
    │   ├── context/AuthContext.jsx
    │   ├── components/
    │   ├── pages/
    │   ├── App.jsx
    │   └── main.jsx
    ├── tailwind.config.js
    └── .env.example
```

## Setup

### Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongodb://127.0.0.1:27017`) or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Backend

```bash
cd backend
cp .env.example .env
# edit .env and set MONGO_URI + JWT_SECRET
npm install
npm run seed     # optional: populates demo startups, investors, jobs
npm run dev      # starts on http://localhost:5000
```

Demo login after seeding: `asha@demo.dev` / `password123`

### 2. Frontend

```bash
cd frontend
cp .env.example .env
# edit .env if your API isn't on localhost:5000
npm install
npm run dev      # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

## API overview

| Method | Route                              | Description                          |
|--------|-------------------------------------|---------------------------------------|
| POST   | /api/auth/register                  | Create an account                     |
| POST   | /api/auth/login                     | Log in, returns a JWT                 |
| GET    | /api/auth/me                        | Current user (auth required)          |
| GET    | /api/startups                       | List/search startups                  |
| GET    | /api/startups/:id                   | Startup detail + open jobs            |
| POST   | /api/startups                       | Create a startup (auth required)      |
| PUT    | /api/startups/:id                   | Update a startup (owner only)         |
| DELETE | /api/startups/:id                   | Delete a startup (owner only)         |
| GET    | /api/investors                      | List/search investors                 |
| GET    | /api/investors/:id                  | Investor detail + portfolio           |
| POST   | /api/investors                      | Create an investor profile            |
| PUT    | /api/investors/:id                  | Update an investor profile (owner)    |
| GET    | /api/funding                        | Recent funding rounds feed            |
| POST   | /api/funding                        | Log a funding round (startup owner)   |
| GET    | /api/jobs                           | List/search open jobs                 |
| GET    | /api/jobs/:id                       | Job detail                            |
| POST   | /api/jobs                           | Post a job (startup owner)            |
| POST   | /api/jobs/:id/apply                 | Apply to a job (auth required)        |
| GET    | /api/users/:id                      | Public profile                        |
| PUT    | /api/users/me                       | Update own profile                    |
| POST   | /api/users/me/save-startup/:id      | Toggle bookmark on a startup          |
| POST   | /api/users/me/save-job/:id          | Toggle bookmark on a job              |

## Notes

- This is a prototype: there's no rate limiting, email verification, file
  uploads, or payment processing. It's meant to demonstrate a full-stack
  MERN build with realistic data modeling, not to be production-ready.
- Passwords are hashed with bcrypt; JWTs are short-lived and stored in
  `localStorage` on the frontend for simplicity.
