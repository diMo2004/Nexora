# Nexora

Nexora is an AI powered career profile and resume tailoring platform. This
repository currently contains the local service foundation: a React + Vite
frontend, Express API, FastAPI document service, PostgreSQL, and Redis.

## Local development

Requirements: Docker Desktop with Compose, Node.js 22 or newer, and Python
3.12 or newer.

Copy `.env.example` to `.env`, replace the local PostgreSQL placeholder with
a random password, then start the service stack:

```sh
docker compose up --build
```

The web app is at <http://localhost:5180>, the API health endpoint is
<http://localhost:3100/health>, and the Python service health endpoint is
<http://localhost:8000/health>. PostgreSQL is published on host port 55433
and binds only to loopback. Compose reads its credentials from the ignored
`.env` file. Do not use the example value in a deployed environment.

The API applies numbered SQL migrations at container startup. Email/password
registration and sign-in use PostgreSQL-backed, HTTP-only sessions. OAuth
buttons appear only for providers configured in the API environment. To
enable Google or GitHub OAuth locally, create provider credentials and set
the matching client ID and secret in the ignored `.env` file. Compose forwards
those values, plus SMTP and `SESSION_SECRET`, into the API container. Register
callbacks at `http://localhost:3100/auth/google/callback` and
`http://localhost:3100/auth/github/callback`. Password recovery requires an
SMTP host and sender address. No OAuth or email credentials belong in source
control.

For Node checks, install dependencies from the repository root with
`npm ci`, then run `npm run typecheck`, `npm run lint`, `npm run format:check`,
`npm test`, `npm run test:e2e`, and `npm run build`. Install the Chromium
browser with `npx playwright install chromium` before the E2E command. In
`services/ai`, install `requirements.txt`, then run `ruff check .`,
`ruff format --check .`, and `pytest`.

## Current limits

Queue workers and object storage are not implemented yet. OAuth and password
recovery need private provider/SMTP configuration. Health endpoints confirm
process availability; they do not replace database readiness checks.
