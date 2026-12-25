# Nexora — Implementation Tracker

**Purpose:** Track what is actually implemented and verified. This is a status ledger, not a product specification. Use the Master Development Checklist for detailed requirements and the existing `AGENTS.md` / `DESIGN.md` for authoritative product and engineering rules.

## Status definitions

- `Unknown` — not inspected; never treat as complete.
- `Not started` — inspected and confirmed absent.
- `In progress` — implementation underway.
- `Implemented` — code exists, but acceptance/testing evidence may be incomplete.
- `Verified` — acceptance criteria and relevant checks passed; evidence is recorded.
- `Blocked` — cannot proceed; blocker is recorded.
- `Deferred` — intentionally outside current MVP or scheduled for later.

## Current known documentation state

| Item | Status | Evidence / note |
| --- | --- | --- |
| `AGENTS.md` | Present | Read from repository during audit on 2026-12-24; pre-existing working-tree edits preserved. |
| `DESIGN.md` | Present | Read from repository during audit on 2026-12-24; pre-existing working-tree edits preserved. |
| Product implementation status | In progress | NX-002/NX-003 scaffold added: web/API/AI service health endpoints, Compose, minimal tests, and CI. Auth, domain features, migrations, and storage remain absent. |
| Repository baseline | Verified | Branch `main`; existing user changes in five documentation files and untracked `.agents/`, `.codex/`, `.gemini/`, `.opencode/`, and `GEMINI.md`; Node v24.11.1, npm 11.6.2, Python 3.14.0, Docker 29.8.0 available. |

Do not infer that a feature is implemented because it appears in either document.

## MVP workstream tracker

Update `Status`, `Owner/agent`, `Evidence`, and `Last updated` as work progresses. Split rows into smaller tasks when a vertical slice requires it.

| ID | Workstream / deliverable | Dependencies | Priority | Status | Acceptance evidence / test reference | Owner/agent | Last updated |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NX-001 | Repository and implementation audit | Existing repository | P0 | Verified | `rg --files`; `git status --short --branch`; tool availability checks on 2026-12-24. Repo contains docs/config only; no application scaffold or runnable checks. Existing changes preserved. | Codex | 2026-12-24 |
| NX-002 | Local development and service foundation | NX-001 | P0 | Implemented | Added web, Express, and FastAPI health services plus Postgres/Redis Compose config. `docker compose config --quiet` passed. Startup/health acceptance is blocked because Docker Desktop Linux engine is unavailable. | Codex | 2026-12-24 |
| NX-003 | CI, lint, type-check, test baseline | NX-001 | P0 | Implemented | After `npm install`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and scoped `npm run format:check` passed locally (2026-12-25). Python pytest passed previously (1 test). GitHub CI has not run. Install reported 16 vulnerabilities; `npm audit` could not fetch advisories (`ENOTFOUND registry.npmjs.org`), so findings remain unassessed and unfixed. | Codex | 2026-12-25 |
| NX-004 | Authentication and private workspace | NX-002 | P0 | Unknown | Email/password, Google/GitHub flows; authorization tests | | |
| NX-005 | Structured master profile schema | NX-002 | P0 | Unknown | Migration, typed records, ownership/provenance tests | | |
| NX-006 | Manual profile creation and editing | NX-005 | P0 | Unknown | End-to-end create/edit/reload workflow | | |
| NX-007 | Resume upload and structured extraction | NX-005, storage | P0 | Unknown | Fixture tests; extracted data remains provisional | | |
| NX-008 | Evidence/provenance and profile versions | NX-005 | P0 | Unknown | Claim source/verification/history; version tests | | |
| NX-009 | Natural-language updates and batch approval | NX-008, AI service | P0 | Unknown | Proposal/diff/approve/reject/transaction tests | | |
| NX-010 | Career tracks | NX-005, NX-008 | P1 | Unknown | Multiple tracks share one factual profile | | |
| NX-011 | JD text/file/URL import | NX-002, storage | P0 | Unknown | Canonical JD fixtures; SSRF/file validation tests | | |
| NX-012 | Company/role normalization and deduplication | NX-011 | P1 | Unknown | Alias, ambiguity, duplicate-role tests | | |
| NX-013 | Internal requirement matching/content selection | NX-008, NX-010, NX-011 | P0 | Unknown | Relevance tests; no opaque-score-only selection | | |
| NX-014 | Conservative tailoring and missing-skill workflow | NX-009, NX-013 | P0 | Unknown | Diff tests; unsupported claim and missing-skill tests | | |
| NX-015 | Batch approval for tailored content | NX-014 | P0 | Unknown | Individual/batch approval and audit tests | | |
| NX-016 | Curated template contract and 5–8 templates | NX-014 | P1 | Unknown | Product-owner templates and rendering fixtures | | |
| NX-017 | Sandboxed PDF rendering and validation | NX-016 | P0 | Unknown | PDF fixtures, sandbox tests, page/overflow checks | | |
| NX-018 | Preview and explicit finalization | NX-017 | P0 | Unknown | Preview-before-finalize E2E; immutable PDF artifact | | |
| NX-019 | Immutable resume snapshots and metadata | NX-008, NX-011, NX-016, NX-018 | P0 | Unknown | Exact input/template metadata; old PDF unchanged after profile update | | |
| NX-020 | History, commits, diffs, rollback | NX-019 | P1 | Unknown | History/diff/restore tests; no in-place mutation of finalized artifact | | |
| NX-021 | Virtual company/role organization | NX-011, NX-012, NX-019 | P1 | Unknown | Automatic hierarchy, ambiguous identity handling, collision/dedup tests | | |
| NX-022 | Durable background tasks and workers | Relevant long-running slices | P1 | Unknown | Retry/idempotency/restart recovery/cancellation tests | | |
| NX-023 | WebSocket task progress and reconnect | NX-022 | P1 | Unknown | Reconnect fetches authoritative task state | | |
| NX-024 | Core agent workspace | NX-009, NX-014, NX-017, NX-022 | P1 | Unknown | Conversation, task timeline, context, diff, artifact, task history | | |
| NX-025 | Privacy, consent, export/deletion | NX-004, storage, AI provider | P0 | Unknown | Consent and per-user isolation tests; deletion/retention evidence | | |
| NX-026 | Backup and restore | Database, object storage | P1 | Unknown | Successful restore test and documented procedure | | |
| NX-027 | End-to-end core journey and regression suite | Core MVP slices | P0 | Unknown | E2E run from profile setup to finalized tailored PDF | | |
| NX-028 | Production deployment and observability | Core MVP slices | P1 | Unknown | Deployment runbook, monitoring, error tracking, secure config | | |
| NX-029 | Beta acceptance and release | NX-027, NX-028 | P1 | Unknown | Signed-off acceptance results and known-issues list | | |
| NX-030 | Developer quality and security toolchain setup | NX-001, NX-002 | P0 | In progress | pytest ran successfully; Ruff and Vitest configured but not installed/run; other scanners remain staged by applicability. See tool table and NX-003 evidence. | Codex | 2026-12-24 |

## Developer tooling setup status

The brief initially listed these tools as not installed/configured. The
repository audit checked command availability on 2026-12-24. Availability
does not mean a tool is configured or has passed a project check. Some tools
become applicable only when their target service, workflow, dependency
manifests, or container artifacts exist.

| Tool | Intended use | Initial status |
| --- | --- | --- |
| pytest | Python unit/integration tests | Configured; `python -m pytest -q` passed (1 test) |
| Ruff | Python linting/formatting | Configured in requirements/pyproject and CI; not installed or run locally |
| Vitest | TypeScript/React unit/component tests | Configured in npm manifest; not installed or run locally |
| Playwright | Browser end-to-end tests | Python CLI available; deferred until browser workflow exists |
| Semgrep | Static security analysis | Not installed; no application source yet |
| Gitleaks | Secret scanning | Not installed; no scan run |
| Trivy | Filesystem/configuration/container scanning | Not installed; no container/dependency artifacts yet |
| OSV-Scanner | Dependency vulnerability scanning | Not installed; no dependency manifests yet |

Record installation/configuration, versions, commands, CI integration, and
first-run results in the relevant workstream before changing any status.

## Deferred / out-of-MVP tracker

| Capability | Status | Release condition |
| --- | --- | --- |
| Job application tracking / interview CRM | Deferred | Explicit product-scope change only |
| User-facing JD match report / ATS score dashboard | Deferred | Explicit product-scope change only |
| Automatic job discovery | Deferred | Explicit product-scope change only |
| Team/shared workspaces | Deferred | Explicit product-scope change only |
| Enterprise SSO/SAML | Deferred | Explicit product-scope change only |
| DOCX resume export | Deferred | Explicit product-scope change only |
| User-facing LaTeX source export | Deferred | Explicit product-scope change only |
| Public template marketplace/plugin ecosystem | Deferred | Explicit product-scope change only |
| Kubernetes | Deferred | Not an MVP requirement |
| Chrome extension | Deferred / broader roadmap | Core import workflow stable; site permissions and supported-page behavior validated |
| Mobile share-in | Deferred / broader roadmap | Platform-specific feasibility and UX validated |
| Advanced branch merge/conflict tooling | Deferred / progressive | Core immutable snapshots/history/diffs/rollback are reliable |
| Additional model providers | Deferred / progressive | Provider adapter contract and concrete need established |
| Advanced custom LaTeX/template tooling | Deferred / progressive | Core curated-template rendering is reliable and sandboxed |

## Feature execution record template

Copy this section for each feature or vertical slice.

### [ID] Feature name

- **Status:** Unknown / Not started / In progress / Implemented / Verified / Blocked / Deferred
- **Product requirement:**
- **User outcome:**
- **In scope:**
- **Out of scope:**
- **Dependencies:**
- **Confirmed architecture touched:**
- **Files/modules inspected:**
- **Files/modules changed:**
- **Database/API contract changes:**
- **Security and data-integrity considerations:**
- **Acceptance criteria:**
  - [ ]
  - [ ]
  - [ ]
- **Tests/checks run and exact result:**
- **Tests not run and reason:**
- **Known limitations/risks:**
- **Documentation updated:**
- **Git commit/checkpoint:**
- **Evidence links/logs/screenshots:**
- **Owner/agent:**
- **Last updated:**

## Weekly / session review

- [ ] Reconcile tracker statuses against actual code and test evidence.
- [ ] Confirm the next smallest valuable vertical slice and its dependencies.
- [ ] Check that no deferred feature has entered MVP scope without approval.
- [ ] Check for product/architecture drift against `AGENTS.md` and `DESIGN.md`.
- [ ] Review regressions, unresolved failures, migrations, and security findings.
- [ ] Update documentation and tracker before ending the work session.
