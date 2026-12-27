# Initial API contracts

All authentication and private-workspace endpoints are served by the Express
API. The authenticated account is derived from the PostgreSQL-backed session;
clients never submit a user ID to select a workspace. JSON requests are limited
to 32 KB. State-changing browser requests with an `Origin` header must match
`WEB_ORIGIN`. The API returns generic `internal_error` responses and does not
log request bodies, cookies, tokens, or passwords.

## Authentication

| Method and path | Purpose | Result |
| --- | --- | --- |
| `GET /auth/providers` | Return configured OAuth providers | `{ google, github }` |
| `POST /auth/register` | Create an email/password account and private workspace identity | `201 { user }`; passwords require 12–72 characters |
| `POST /auth/login` | Start an authenticated session | `{ user }`; invalid credentials share one response |
| `POST /auth/logout` | Revoke the current session | `204` |
| `GET /auth/google` | Start Google OAuth sign-in | Provider redirect when configured |
| `GET /auth/github` | Start GitHub OAuth sign-in | Provider redirect when configured |
| `GET /auth/{provider}?link=true` | Link a provider to the already authenticated account | Provider redirect; callback verifies the same account |
| `POST /auth/recovery/request` | Send a one-time password recovery link | `202` with non-enumerating message |
| `POST /auth/recovery/complete` | Consume the recovery token and change password | `204` |
| `GET /me` | Read current account, privacy choices, and linked providers | `401` unless authenticated |
| `PATCH /me/privacy` | Set external-AI and model-training consent | Booleans; training consent requires AI-processing consent |
| `GET /me/export` | Export current account and privacy metadata | JSON attachment |
| `DELETE /me` | Delete the current account and cascading data | Password required for password accounts; `204` |

OAuth identity is keyed by provider subject. A matching email never silently
links an OAuth identity to an existing account. The user must sign in first
and start the explicit link flow. OAuth requires provider credentials and
`OAUTH_CALLBACK_BASE_URL`; password recovery requires SMTP environment values.

## Service boundaries

- The browser uses the Express API for account/session, privacy, and workspace
  operations. It does not receive database credentials.
- FastAPI owns AI/document operations and exposes its own health endpoint.
- PostgreSQL owns account, provider-link, recovery-token, privacy-preference,
  and session records. Redis remains available for future queue/broker use;
  it does not hold durable task state.
- The current API contract is HTTP JSON. Cross-service AI/document contracts
  will be added when the first consuming workflow is implemented.
