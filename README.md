# Nexora

Nexora is an AI powered career profile and resume tailoring platform. This
repository currently contains the local service foundation: a React + Vite
frontend, Express API, FastAPI document service, PostgreSQL, and Redis.

## Local development

Requirements: Docker Desktop with Compose, Node.js 22 or newer, and Python
3.12 or newer.

Start the service stack:

```sh
docker compose up --build
```

The web app is at <http://localhost:5173>, the API health endpoint is
<http://localhost:3000/health>, and the Python service health endpoint is
<http://localhost:8000/health>. Local database credentials in `compose.yaml`
are for development only. Do not use them in a deployed environment.

For Node checks, install dependencies from the repository root with
`npm install`, then run `npm run typecheck`, `npm run lint`, `npm test`, and
`npm run build`. In `services/ai`, install `requirements.txt`, then run
`ruff check .`, `ruff format --check .`, and `pytest`.

## Current limits

Authentication, database schema/migrations, queue workers, and object storage
are not implemented yet. The current health endpoints confirm process
availability only.
