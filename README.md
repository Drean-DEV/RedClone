# RedClone

A Reddit-style discussion app built with SvelteKit 2 (Svelte 5 and Tailwind CSS v4), Deno, Hono, and PostgreSQL. Includes Docker Compose for running the stack locally and Playwright end-to-end tests.

## Features

- Browse, search, create, and delete communities (`c/<name>`).
- Create posts inside communities, browse a global home feed, and sort by newest or top voted.
- Comment on posts, with counts updating right away and delete controls for your own content.
- Upvote, downvote, switch, or remove votes on posts and comments.
- Register and log in with email and password (`scrypt` hashing and HS256 JWT tokens).
- Switch between light and dark mode, with your preference saved in `localStorage`.
- Run PostgreSQL, the API server, and the frontend together via Docker Compose, with schema setup and healthchecks included.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | SvelteKit 2, Svelte 5 (runes), Tailwind CSS v4, Vite 6, `@sveltejs/adapter-node` |
| Backend | Deno 2, Hono 4, `@denorg/scrypt`, `postgres` (`postgres.js`) |
| Database | PostgreSQL 17 |
| E2E testing | Playwright |
| Containers | Docker & Docker Compose |

## Project structure

```text
redclone/
├── client/                  # SvelteKit 2 + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── app.css          # Tailwind v4 styles & dark mode custom variant
│   │   ├── app.html         # HTML shell & anti-FOUC theme bootstrap
│   │   ├── lib/
│   │   │   ├── apis/        # REST API clients (auth, communities, posts, comments)
│   │   │   ├── components/  # Reusable Svelte 5 UI components
│   │   │   ├── states/      # Reactive Svelte 5 rune stores
│   │   │   └── utils/       # Auth-aware fetch helpers & formatters
│   │   └── routes/          # SvelteKit pages & redirect handlers
│   ├── Dockerfile
│   └── package.json
├── server/                  # Deno + Hono REST API
│   ├── controllers/         # Request validation & HTTP responses
│   ├── database/            # PostgreSQL client setup
│   ├── repositories/        # SQL queries
│   ├── app.js               # Route wiring, CORS & error handlers
│   ├── app-run.js           # Server entrypoint
│   ├── middlewares.js       # Required & optional JWT auth middlewares
│   ├── deno.json
│   └── Dockerfile
├── database-migrations/
│   └── V1__initial_schema.sql
├── e2e-tests/               # Playwright end-to-end tests
│   ├── tests/
│   ├── package.json
│   └── playwright.config.js
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Quick start (Docker Compose)

Requires [Docker](https://docs.docker.com/get-docker/) and Docker Compose.

1. Clone the repository and move into the project folder:

   ```bash
   git clone <your-repo-url>
   cd redclone
   ```

2. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

   Change `JWT_SECRET` and `POSTGRES_PASSWORD` in `.env` before using this outside local development.

3. Build and start PostgreSQL, the API server, and the client:

   ```bash
   docker compose up --build
   ```

4. Once the containers are running:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8000
   - Health check: http://localhost:8000/api/health

To stop the stack (add `-v` to wipe the database volume):

```bash
docker compose down
```

## Local development (without Docker)

Requires [Node.js 22+](https://nodejs.org/), [Deno 2.4+](https://deno.com/), and [PostgreSQL 17](https://www.postgresql.org/).

### 1. Database

Create the database and apply the schema:

```bash
createdb redclone
psql -d redclone -f database-migrations/V1__initial_schema.sql
```

### 2. Backend server

```bash
cd server
export PGHOST=localhost PGPORT=5432 PGUSER=redclone PGPASSWORD=redclone_dev_password PGDATABASE=redclone
export JWT_SECRET=change_me_to_a_long_random_secret
export CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
deno task dev
```

### 3. Frontend client

```bash
cd client
npm install
PUBLIC_API_URL=http://localhost:8000 npm run dev
```

## Environment variables

Defaults are defined in [`.env.example`](.env.example):

| Variable | Default | Description |
| --- | --- | --- |
| `POSTGRES_USER` | `redclone` | PostgreSQL username |
| `POSTGRES_PASSWORD` | `redclone_dev_password` | PostgreSQL password |
| `POSTGRES_DB` | `redclone` | PostgreSQL database name |
| `POSTGRES_PORT` | `5432` | Host port for PostgreSQL |
| `SERVER_PORT` | `8000` | Host port for the API server |
| `JWT_SECRET` | `change_me_to_a_long_random_secret` | Secret key used to sign and verify JWTs |
| `CORS_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed CORS origins (or `*`) |
| `CLIENT_PORT` | `5173` | Host port for the SvelteKit client |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Public origin for SvelteKit `adapter-node` |
| `PUBLIC_API_URL` | `http://localhost:8000` | Backend API base URL used by the browser client |

## API endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server and database health check |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/auth/me` | Required | Get the currently authenticated user |
| `GET` | `/api/homepage` | Optional | Fetch latest posts across all communities |
| `GET` | `/api/communities` | Public | List all communities |
| `GET` | `/api/communities/:communityId` | Public | Fetch a single community |
| `POST` | `/api/communities` | Required | Create a community |
| `DELETE` | `/api/communities/:communityId` | Creator | Delete a community |
| `GET` | `/api/communities/:communityId/posts` | Optional | List posts in a community |
| `GET` | `/api/communities/:communityId/posts/:postId` | Optional | Fetch a single post |
| `POST` | `/api/communities/:communityId/posts` | Required | Create a post in a community |
| `DELETE` | `/api/communities/:communityId/posts/:postId` | Creator | Delete a post |
| `POST` | `/api/communities/:communityId/posts/:postId/upvote` | Required | Toggle upvote on a post |
| `POST` | `/api/communities/:communityId/posts/:postId/downvote` | Required | Toggle downvote on a post |
| `GET` | `/api/communities/:communityId/posts/:postId/comments` | Optional | List comments for a post |
| `POST` | `/api/communities/:communityId/posts/:postId/comments` | Required | Add a comment to a post |
| `DELETE` | `/api/communities/:communityId/posts/:postId/comments/:commentId` | Creator | Delete a comment |
| `POST` | `/api/communities/:communityId/posts/:postId/comments/:commentId/upvote` | Required | Toggle upvote on a comment |
| `POST` | `/api/communities/:communityId/posts/:postId/comments/:commentId/downvote` | Required | Toggle downvote on a comment |

## Running end-to-end tests

With the stack running at `http://localhost:5173`:

```bash
cd e2e-tests
npm install
npx playwright install chromium
npm test
```

To point the tests at a different URL, set `BASE_URL`:

```bash
BASE_URL=http://localhost:5173 npm test
```
