# Initial API contracts

All authentication and private-workspace endpoints are served by the Express
API. The authenticated account is derived from the PostgreSQL-backed session;
clients never submit a user ID to select a workspace. JSON requests are limited
to 32 KB. State-changing browser requests with an `Origin` header must match
`WEB_ORIGIN`. The API returns generic `internal_error` responses and does not
log request bodies, cookies, tokens, or passwords.

## Authentication

| Method and path                  | Purpose                                                                                               | Result                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `GET /auth/providers`            | Return configured OAuth providers                                                                     | `{ google, github }`                                      |
| `POST /auth/register`            | Create an email/password account and private workspace identity                                       | `201 { user }`; passwords require 12–72 characters        |
| `POST /auth/login`               | Start an authenticated session                                                                        | `{ user }`; invalid credentials share one response        |
| `POST /auth/logout`              | Revoke the current session                                                                            | `204`                                                     |
| `GET /auth/google`               | Start Google OAuth sign-in                                                                            | Provider redirect when configured                         |
| `GET /auth/github`               | Start GitHub OAuth sign-in                                                                            | Provider redirect when configured                         |
| `GET /auth/{provider}?link=true` | Link a provider to the already authenticated account                                                  | Provider redirect; callback verifies the same account     |
| `POST /auth/recovery/request`    | Send a one-time password recovery link                                                                | `202` with non-enumerating message                        |
| `POST /auth/recovery/complete`   | Consume the recovery token and change password                                                        | `204`                                                     |
| `GET /me`                        | Read current account, privacy choices, and linked providers                                           | `401` unless authenticated                                |
| `PATCH /me/privacy`              | Set external-AI and model-training consent                                                            | Booleans; training consent requires AI-processing consent |
| `GET /me/export`                 | Export account/privacy metadata and master-profile records, versions, sources, and retained originals | JSON attachment                                           |
| `DELETE /me`                     | Delete the current account and cascading data                                                         | Password required for password accounts; `204`            |

OAuth identity is keyed by provider subject. A matching email never silently
links an OAuth identity to an existing account. The user must sign in first
and start the explicit link flow. OAuth requires provider credentials and
`OAUTH_CALLBACK_BASE_URL`; password recovery requires SMTP environment values.

## Master career profile

All `/me/profile` routes require the current PostgreSQL-backed session. The
authenticated principal scopes every query and mutation; clients do not send a
user ID. Profile records use typed sections (`skills`, `experiences`,
`internships`, `projects`, `education`, `achievements`, `certifications`, and
`additional`) with structured JSON data. Proposals do not change current
records until approved.

| Method and path                                         | Purpose                                                                    | Result                               |
| ------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------ |
| `GET /me/profile`                                       | Read active records and current version                                    | `{ version, records }`               |
| `GET /me/profile/versions`                              | Read immutable profile snapshots                                           | `{ versions }`                       |
| `GET /me/profile/proposals`                             | Read pending/clarification proposals and their items                       | `{ proposals }`                      |
| `POST /me/profile/proposals`                            | Create manual add/update/delete proposal items                             | `201 { proposalId }`                 |
| `PATCH /me/profile/proposals/:proposalId/items/:itemId` | Edit a pending item and its verification/support metadata                  | `{ updated: true }`                  |
| `POST /me/profile/proposals/:proposalId/approve`        | Approve selected `itemIds`, or the whole batch when omitted                | `{ version, approvedCount }`         |
| `POST /me/profile/proposals/:proposalId/reject`         | Reject selected `itemIds`, or the whole batch when omitted                 | `{ rejectedCount }`                  |
| `POST /me/profile/proposals/natural-language`           | Parse supported additions into a proposal; request clarification otherwise | `201 { proposalId, clarification? }` |
| `POST /me/profile/resume-import`                        | Extract PDF/DOCX/TXT/Markdown into provisional proposal items              | `201 { proposalId, extractedCount }` |

Natural-language parsing currently supports explicit “Add skill: …” and “Add
project: … — …” additions. Other language is stored as a clarification request;
it is never interpreted as permission to mutate profile facts. Resume parsing
runs locally in the Python service. Extracted items remain `extracted` until a
user reviews and approves them, at which point approval records user
confirmation. Evidence-supported claims require a same-owner supporting profile
record. Resume uploads are limited to 10 MB; original bytes are retained only
when the user selects retention. Retained bytes are included in account export.

Approvals validate records and ownership again inside a transaction, create a
profile version snapshot, and write an audit event. Rejected proposals do not
change the current profile. Agent preferences have no fields in profile records
and remain a separate future domain.

## Service boundaries

- The browser uses the Express API for account/session, privacy, profile, and
  workspace operations. It does not receive database credentials.
- FastAPI owns local resume text extraction and exposes health and extraction
  endpoints. This extraction path does not call an external AI provider.
- PostgreSQL owns account, provider-link, recovery-token, privacy-preference,
  and session records. Redis remains available for future queue/broker use;
  it does not hold durable task state.
- The current API contract is HTTP JSON. Cross-service AI/document contracts
  will be added when the first consuming workflow is implemented.
