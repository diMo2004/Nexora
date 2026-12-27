# Database and local development

## Local configuration

Copy `.env.example` to an untracked `.env` and set a random local PostgreSQL
password. Compose binds local service ports to loopback and sets
service-to-service URLs explicitly. The current host mappings are web 5180,
API 3100, and PostgreSQL 55433 because the standard host ports were already
unavailable in this environment. The API requires `DATABASE_URL`;
production also requires a random `SESSION_SECRET` of at least 32 characters.
Set `DATABASE_SSL=true` when the database requires TLS.

OAuth is optional in local development. Set a provider client ID and secret
and register the callback URL shown in the README. SMTP recovery requires
`SMTP_HOST`, `EMAIL_FROM`, and optionally SMTP port/security/user/password.
No credentials are checked into source control.

## Migrations

Numbered SQL migrations live in `services/api/src/db/migrations`. The runner
creates `schema_migrations`, applies each unapplied SQL file in sorted order
inside a PostgreSQL transaction, and records its filename only after the SQL
commits. Do not edit a migration already applied in a shared environment; add
the next numbered migration instead.

Current migration `001_initial.sql` creates users, OAuth identities, recovery
tokens, privacy choices, and PostgreSQL-backed session storage. It is additive
and has no destructive rollback. Before applying future destructive changes
to user data, take a database backup and provide a reviewed recovery or
forward-fix plan. In the current MVP there is no production dataset to roll
back.

Migration `002_master_profile.sql` adds owner-scoped profile source records,
typed profile facts, immutable version snapshots, pending proposal batches and
items, and audit events. The original resume bytes are stored only when the
user opts into retention; extracted text and a content hash are kept as source
metadata. Active facts are soft-deleted by profile version so prior snapshots
remain reviewable. Apply it through the normal API migration runner; do not
manually run it against an existing database.

The local resume extractor uses pinned PyMuPDF for PDF text and Python's
standard library for DOCX/TXT/Markdown parsing. It has upload, page, archive
expansion, and extracted-text bounds. `docker compose build ai` installs the
service dependency. The current natural-language proposal parser supports
clear skill/project additions and asks for clarification on other or
ambiguous requests; it does not call an external model.

The API development command applies pending migrations before starting. The
production build copies SQL migration assets beside compiled code; `npm start`
applies pending migrations before serving requests.

## Runtime and logging

The API logs one structured JSON event per completed request with method,
path, response status, and duration. It does not include query strings,
headers, request bodies, emails, passwords, recovery tokens, or provider
tokens. Unexpected failures return a generic JSON error. Production cookies
are HTTP-only, `SameSite=Lax`, and `Secure`; the deployment must terminate TLS
and set the session secret through its secret manager.
