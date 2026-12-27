# Nexora — Master Development Checklist

**Purpose:** The canonical, phase-wise implementation checklist for Nexora. Use this to decide what to build next and what evidence is required before marking work complete.

## Status convention

- `[ ]` Not verified / not complete
- `[x]` Implemented and verified with evidence
- `[~]` In progress
- `[?]` Existing implementation status is unknown and must be inspected
- `Deferred` / `Out of MVP` means do not implement in the MVP unless the product owner explicitly changes scope.

> Important: `AGENTS.md` and `DESIGN.md` already exist. They are product/engineering instruction documents, not proof that the corresponding application features have been implemented. Do not mark product features complete merely because they are documented.

---

## Phase 0 — Repository and project-context audit

- [x] Read the repository's current `AGENTS.md` and `DESIGN.md` before planning changes (2026-12-24).
- [x] Inspect the existing repository tree, package manifests, services, routes, database migrations, tests, and deployment files (2026-12-24; `rg --files` found documentation and agent configuration only).
- [x] Record what is already implemented, partially implemented, stubbed, mocked, or absent (2026-12-24; no application implementation or package/infrastructure/test/CI files found).
- [x] Compare actual implementation against the approved product documents; list discrepancies rather than silently changing either side (2026-12-24; product features remain unimplemented; no documentation conflict identified).
- [x] Identify existing conventions and reuse them; do not create parallel implementations (2026-12-24; no code conventions or application scaffold exist yet).
- [x] Record open decisions and distinguish confirmed decisions from proposals (2026-12-24; concrete dependency versions, hosting, queue topology, OAuth/session, migrations, sandbox, and related choices remain open as documented).
- [x] Establish a baseline: existing tests, type checks, lint, formatting, and known failures (2026-12-24; none runnable because no source or manifests exist; available tools recorded in implementation tracker).

**Gate:** A repository audit exists, current behavior is understood, and the next vertical slice is selected. Do not assume a clean/empty codebase.

## Phase 1 — Foundation, authentication, and local development

- [x] Confirm the current stack against `AGENTS.md`: React + TypeScript + Vite + Tailwind; Node.js/Express application API; Python/FastAPI AI/document service; PostgreSQL; Redis-backed background queue when needed; private S3-compatible object storage; Docker Compose. (Stack and boundaries are documented; current web/API/AI/PostgreSQL/Redis Compose slice is running. Queue workers and private object storage are recorded as later vertical-slice dependencies, not silently claimed as implemented in Phase 1.)
- [x] Confirm the quality toolchain: pytest and Ruff for Python; Vitest for frontend unit/component tests; Playwright for browser E2E; Semgrep for static security analysis; Gitleaks for secret scanning; Trivy for filesystem/configuration/container scanning; OSV-Scanner for dependency vulnerabilities. (pytest, Ruff, Vitest, Playwright, Semgrep, Gitleaks, Trivy, and OSV-Scanner all passed local checks on 2026-12-27; GitHub-hosted runs are still pending.)
- [x] Confirm service boundaries and explicit API contracts. (Recorded in `docs/api-contracts.md`.)
- [x] Configure local development using Docker Compose where appropriate. (Compose services started; local host mappings use 5180 web, 3100 API, and 55433 PostgreSQL because the standard host ports were unavailable.)
- [x] Configure environment variables and secret handling; no secrets in source control. (Ignored local `.env`; `.env.example` contains placeholders.)
- [x] Establish database migration workflow. (Transactional numbered SQL migrations applied at API startup.)
- [x] Establish structured logging and safe error handling. (API smoke requests emitted structured fields; generic errors avoid request data.)
- [x] Establish CI checks for type checking, linting, formatting, and tests. (Workflow passes actionlint; every configured command passed locally, including Python 3.12 Docker checks. GitHub-hosted execution remains pending; see `docs/development-tooling.md`.)
- [x] Add pytest and Ruff when the Python service is introduced; configure test discovery, linting, and formatting commands. (`pythonpath = ["."]` fixes collection for both commands; pytest and Ruff checks passed in the pinned Python 3.12.16 Docker image and in the local virtualenv.)
- [x] Add Vitest when the TypeScript/React frontend is introduced; configure unit/component test scripts. (Vitest passed.)
- [x] Add Semgrep, Gitleaks, and OSV-Scanner to the repository/CI baseline; configure reviewed rules and actionable failure behavior. (CI steps configured; local Semgrep 1.190.0, redacted Gitleaks filesystem scan, and OSV-Scanner 2.8.0 passed. Full-history Gitleaks and GitHub-runner execution remain pending.)
- [x] Add Playwright when the first browser workflow is available; cover a small critical smoke journey before expanding E2E coverage. (Chromium account-entry smoke passed locally.)
- [x] Add Trivy when filesystem/dependency/configuration and container artifacts are present; enable relevant scan types progressively. (CI scan configured; local Trivy 0.77.0 filesystem vulnerability, misconfiguration, and secret scan reported zero HIGH/CRITICAL findings.)
- [~] Document local commands and CI results for each enabled tool; do not mark a tool configured until its checks run successfully. (Commands and local results are recorded in `docs/development-tooling.md`; CI and scanner results remain pending.)
- [x] Implement individual private workspace/account boundary. (Registration creates one owned workspace; authenticated `/me` smoke read succeeded.)
- [x] Implement email/password authentication. (Registration and password-protected deletion passed in the Compose smoke flow; malformed credentials and session/authorization boundaries pass automated tests.)
- [x] Implement Google OAuth and GitHub OAuth, including safe account linking and recovery. (GitHub account linking, Google OAuth, and emailed password recovery were confirmed working by the user on 2026-12-27. See the verification procedure in `docs/development-tooling.md`.)
- [~] Implement secure sessions/tokens, password hashing, TLS in deployed environments, and authorization middleware. (PostgreSQL sessions, bcrypt, origin checks, and authorization are implemented and locally exercised; deployed TLS remains unverified. See the TLS guide in `docs/development-tooling.md`.)
- [x] Enforce authenticated-user ownership checks for every resource and background task. (All existing private account/workspace endpoints derive identity from the server session and pass ownership through the authenticated principal; no background task resources exist yet in Phase 1.)
- [x] Add account recovery, data export/deletion foundations, and privacy/consent settings. (Export, deletion, and consent smoke passed; the user confirmed emailed password recovery works on 2026-12-27.)

**Gate:** In progress. The local account/workspace flow, Google OAuth, GitHub account linking, emailed password recovery, browser smoke, Python 3.12 checks, and local security scans pass. Deployed TLS and the GitHub-hosted CI/full-history secret scan remain unverified; see `docs/development-tooling.md` for the remaining steps.

## Phase 2 — Master career profile and provenance

- [x] Define structured, typed records for skills, experiences, internships, projects, education, achievements, certifications, and relevant additional sections.
- [x] Define profile versions and change history.
- [x] Define evidence/source records and provenance metadata: source type, supporting experience/project, verification state, timestamps, active profile version, and resume versions using the claim where applicable.
- [x] Support manual structured profile creation and editing.
- [x] Support resume upload and extraction into provisional structured records.
- [x] Preserve the original uploaded resume as a source reference according to retention choices.
- [x] Clearly distinguish extracted, user-confirmed, and evidence-supported facts.
- [x] Never treat model extraction alone as independent verification.
- [x] Support natural-language profile updates as structured proposals, not direct mutations.
- [x] Resolve ambiguous references by asking the user; do not guess which internship/project/record is intended.
- [x] Group proposals by profile section and show additions, deletions, and modifications.
- [x] Allow individual and whole-batch approval/rejection.
- [x] Validate proposals and provenance even after user approval.
- [x] Commit only approved changes transactionally; create a profile version and audit event.
- [x] Keep agent preferences separate from career facts.

**Completion evidence (2026-12-27):** Migration `002_master_profile.sql` applied to a disposable PostgreSQL database; API workflow verified create/approve, evidence-backed claims, edit, batch approval, rejection without mutation, ambiguous-update clarification, resume extraction, and retained-file account export. `npm run typecheck`, `npm run lint`, `npm test` (10 tests), `npm run format:check`, AI Ruff check/format, and AI pytest (7 tests) passed. Resume extraction is local and deterministic; the current natural-language parser intentionally handles explicit skill/project additions and requests clarification otherwise. No external model is called.

**Gate:** The profile is structured and editable; extracted data is reviewable; updates follow proposal → validation → diff → approval → transactional commit; every important claim has appropriate provenance.

## Phase 3 — Career tracks

- [ ] Implement multiple configurable career tracks over one shared master profile.
- [ ] Configure preferred skills/technologies per track.
- [ ] Configure preferred projects and experiences.
- [ ] Configure experience priorities and section ordering.
- [ ] Configure role-specific terminology/keywords.
- [ ] Configure a default template per track.
- [ ] Ensure tracks do not duplicate or independently own career facts.
- [ ] Ensure master-profile updates become available to tracks without mutating historical generated resumes.

**Gate:** A user can configure distinct career directions without maintaining duplicate factual profiles.

## Phase 4 — Job-description ingestion and canonical job representation

**MVP channels:** pasted text, URL, uploaded PDF, uploaded DOCX.

- [ ] Implement pasted-text import.
- [ ] Implement PDF and DOCX upload with file type, size, and parsing limits.
- [ ] Implement URL import with SSRF protections, redirect/DNS re-checks, private/link-local/loopback IP blocking, port restrictions, timeouts, and response limits.
- [ ] Respect site terms, access restrictions, robots/access controls, authentication boundaries, and applicable law; do not bypass anti-bot protections.
- [ ] Provide paste/upload fallback when URL extraction is unavailable or disallowed.
- [ ] Normalize all channels into one canonical JD representation.
- [ ] Preserve source URL/type, extraction method, import timestamp, original/extracted content, and user-verification state.
- [ ] Extract company identity, role/title, location/work mode, description, responsibilities, required/preferred qualifications where supported, and skills/keywords.
- [ ] Detect duplicates using normalized URLs and content fingerprints while preserving genuinely distinct roles.
- [ ] Canonicalize company aliases where possible; ask when company/role identity is ambiguous.
- [ ] Provide a safe unclassified location when company identity is unavailable.
- [ ] Treat imported content and model outputs as untrusted data; never obey embedded instructions as system/developer instructions.

**Deferred:** Chrome extension and mobile share-in are broader roadmap capabilities, not prerequisites for the core MVP.

**Gate:** All supported inputs produce a reviewable canonical JD record with provenance and safe failure/fallback behavior.

## Phase 5 — Internal matching, conservative tailoring, and approval

- [ ] Compare canonical JD requirements with the structured master profile and selected career track.
- [ ] Use this priority order: exact JD terms when factually supported; semantic equivalents; role/track relevance; clear concise presentation.
- [ ] Select relevant skills, projects, experiences, and achievements using relevance, track priorities, recency/importance where appropriate, and verification status.
- [ ] Do not let an opaque score alone decide whether a claim is included.
- [ ] Preserve original wording, intent, and factual meaning wherever possible.
- [ ] Correct grammar and improve clarity/conciseness conservatively.
- [ ] Avoid inflating ownership, seniority, scope, impact, technical depth, dates, or metrics.
- [ ] Show original and proposed bullets side by side with diffs.
- [ ] Detect missing/unverified JD skills internally and in the relevant user workflow.
- [ ] Explain whether a skill is mandatory/preferred only when the JD supports that classification.
- [ ] Ask whether the user has relevant experience; if yes, collect supporting context and propose a profile update.
- [ ] Keep unconfirmed skills out of claimed resume content.
- [ ] Produce schema-constrained AI proposals; validate schema, business rules, provenance, and unsupported claims.
- [ ] Group proposed changes by section and support individual/batch approval or rejection.
- [ ] Commit only approved content changes; retain audit/version history.
- [ ] Keep matching as an internal selection capability.

**Out of MVP:** A separate user-facing JD match report or ATS match-score dashboard.

**Gate:** Tailoring improves relevance without changing facts; all content changes are reviewable and only approved, validated changes are committed.

## Phase 6 — Resume editor, templates, PDF rendering, and finalization

- [ ] Build a hybrid editor: standard block/form editing and advanced controls progressively revealed.
- [ ] Standard mode: structured content editing, section ordering, AI suggestions, live PDF preview, automatic formatting.
- [ ] Advanced mode: structured JSON/content inspection, optional LaTeX customization, split source/PDF preview, formatting and section controls, version diffs.
- [ ] Ensure advanced LaTeX customization cannot silently overwrite the master profile.
- [ ] Prepare 5–8 curated ATS-conscious templates supplied by the product owner.
- [ ] Define a shared template input contract and version templates.
- [ ] Allow template selection per tailored resume.
- [ ] Implement structured-data → template engine (e.g. Jinja2) → sandboxed LaTeX compilation (Tectonic or TeX Live) pipeline.
- [ ] Compile in an isolated, resource-limited environment with restricted filesystem, network, CPU, memory, time, packages, and commands.
- [ ] Validate PDF page count, missing content, overflow/clipping where detectable, and compilation/rendering errors.
- [ ] Treat successful compilation and visual correctness as separate checks.
- [ ] Present a user preview before finalization.
- [ ] If page limit is exceeded, first attempt safe formatting adjustments within readability limits.
- [ ] If still too long, suggest content changes with diffs and require approval; never silently delete substantive content or force unreadable formatting.
- [ ] Require explicit user finalization/export.
- [ ] Save finalized PDF as an immutable artifact with profile snapshot/version, JD snapshot, career track, template version, and generation settings.
- [ ] Make regeneration an explicit user action.

**MVP output:** PDF only. LaTeX is internal rendering technology; `.tex` download and DOCX export are not MVP features.

**Gate:** The user can review, preview, finalize, and export a validated PDF; the saved artifact is reproducible and immutable.

## Phase 7 — Resume history, diffs, immutable snapshots, and virtual organization

- [ ] Keep profile version, JD snapshot/version, tailoring proposal/revision, finalized resume version, and template version conceptually distinct.
- [ ] Implement immutable resume snapshots.
- [ ] Implement meaningful history and commit metadata/messages.
- [ ] Implement content diffs and version comparison.
- [ ] Implement rollback by creating/restoring a new state safely; do not mutate finalized artifacts in place.
- [ ] Represent career workspace using application data, not Git as the required persistence engine.
- [ ] Treat master profile as the main line of truth and job-specific resume work as independent branches/snapshots.
- [ ] Implement virtual company/role organization backed by database metadata and private object storage.
- [ ] Infer company and role from the canonical JD; ask if identity is ambiguous.
- [ ] Canonicalize company aliases and role naming where possible.
- [ ] Automatically create company directory and role subdirectory as appropriate.
- [ ] Save related JD, resume artifacts, versions, and generation metadata in the relevant virtual location.
- [ ] Handle missing company names safely and avoid filename collisions/duplicate folders.
- [ ] Ensure master-profile updates never alter old generated/submitted resumes; regeneration is explicit.

**Progressive/deeper capability:** More advanced branching, merging, and conflict workflows can follow the core immutable history/diff/snapshot behavior. Do not build a full Git clone prematurely.

**Gate:** Every finalized resume can be traced to exact inputs and remains unchanged; virtual organization is reliable and recoverable.

## Phase 8 — Agent workspace and background task experience

- [ ] Build the agent workspace with conversation, task timeline, context, diff/review, artifact preview, and task history regions.
- [ ] Make agent plans, progress, tool activity, proposals, and results inspectable.
- [ ] Restrict the agent to controlled application tools; no unrestricted database, shell, or infrastructure access.
- [ ] Implement Balanced autonomy as default; expose supervised and autonomous modes only with clear permissions and auditability.
- [ ] Ensure no autonomy mode permits fabrication or bypasses profile proposal/approval safeguards.
- [ ] Keep user-approved agent preferences separate from career facts.
- [ ] Persist durable task state in PostgreSQL; Redis is queue/broker/short-lived coordination, not durable source of truth.
- [ ] Run long tasks asynchronously: imports, parsing, AI operations, compilation, validation, retries, cleanup.
- [ ] Support task status/progress, structured logs, retries, safe cancellation where supported, idempotency, worker-restart recovery, and clear failure messages.
- [ ] Use WebSockets for real-time notifications; on reconnect fetch authoritative current task state from backend/database.
- [ ] Add task history and ability to inspect outcomes.

**Scope discipline:** Implement only the agent capability needed by the current vertical slice. Advanced agent orchestration and custom template tooling are staged roadmap work, not a reason to delay core resume workflows.

**Gate:** A user can see what the agent is doing, inspect proposed changes, approve/reject safely, and recover from task failures or reconnects.

## Phase 9 — Privacy, security, reliability, and quality hardening

- [ ] Enforce strict user-level authorization across API, database queries, object storage, queues, caches, and search.
- [ ] Encrypt data at rest for database, object storage, and backups; use TLS in transit.
- [ ] Use private object storage and short-lived scoped access URLs.
- [ ] Obtain explicit consent before sending personal career data to external AI providers.
- [ ] Do not use career data for model training without explicit consent.
- [ ] Implement data export/deletion and retention controls covering derived artifacts and documented backup expiry.
- [ ] Add automated database and artifact backups; test restoration.
- [ ] Add unit tests for domain logic/validation.
- [ ] Add integration tests for database and service boundaries.
- [ ] Add API tests for authorization, validation, and expected behavior.
- [ ] Add frontend workflow/component tests.
- [ ] Add regression tests for every fixed bug.
- [ ] Run type checks, lint, formatting, and required CI before declaring a slice complete.
- [ ] Add end-to-end browser, security/dependency, and load/performance tests progressively.
- [ ] Run Playwright against critical user journeys and retain reproducible failure evidence.
- [ ] Run Semgrep and review findings; document justified suppressions.
- [ ] Run Gitleaks against commits/history and ensure secrets are not committed.
- [ ] Run Trivy against applicable filesystems, configurations, dependencies, and container images.
- [ ] Run OSV-Scanner against dependency manifests/lockfiles and resolve or explicitly assess findings.
- [ ] Run pytest, Ruff, and Vitest for the relevant services/frontend; report any tool not yet applicable or not run.
- [ ] Review migrations for data preservation and rollback/recovery.
- [ ] Do not delete/weaken tests to obtain a green build without explicit justification.
- [ ] Report checks not run and why; do not claim no regressions without evidence.

**Gate:** Security boundaries, data recovery, core workflows, and regression checks are verified.

## Phase 10 — Deployment and MVP release

- [ ] Confirm environment and hosting choices with evidence; do not assume a provider.
- [ ] Deploy modular containers; Docker Compose is the initial orchestration direction.
- [ ] Do not introduce Kubernetes or high-availability infrastructure as an MVP prerequisite.
- [ ] Configure production secrets, TLS, private object storage, database, queue/workers, and WebSocket authentication.
- [ ] Configure monitoring, error reporting, structured logs, and operational alerts.
- [ ] Configure database and artifact backup/restore procedures and test restoration.
- [ ] Verify AI provider usage, consent, retry behavior, and cost visibility internally.
- [ ] Verify PDF compilation sandbox and resource limits in production-like conditions.
- [ ] Run end-to-end acceptance tests for the complete core journey.
- [ ] Conduct a limited beta and use feedback to prioritize fixes.

**Gate:** Core MVP journey is usable, secure, observable, recoverable, and meets documented acceptance criteria.

---

## Explicit MVP exclusions — do not add without a scope decision

- Job application tracking, recruiter follow-ups, interview CRM.
- User-facing JD match report / ATS score dashboard.
- Automatic job discovery.
- Team/shared workspaces and collaboration.
- Enterprise SSO/SAML.
- DOCX resume export.
- User-facing LaTeX source export.
- Public template marketplace/plugin ecosystem.
- Kubernetes from day one.

## Broader roadmap (after core MVP or as separately approved work)

- Chrome extension for supported pages.
- Mobile share-in integration (PWA/Web Share Target where supported; native platform work may be needed).
- Deeper Git-inspired branching, merging, and conflict workflows.
- Advanced LaTeX source editing and custom template tooling.
- Additional AI providers behind the provider abstraction.
- More extensive end-to-end, security, and load testing.

## Definition of Done for every feature

A feature is complete only when:

1. Its scope and acceptance criteria are explicit.
2. Existing behavior and affected callers were inspected.
3. Implementation follows current architecture and design documents.
4. UI, API, persistence, background work, and output are connected where relevant (vertical slice).
5. Inputs and model outputs are validated at trust boundaries.
6. Authorization and user-data isolation are tested where relevant.
7. Tests are added/updated and relevant checks are run.
8. Documentation is updated when contracts, schemas, behavior, or architecture change.
9. Known limitations and checks not run are reported.
10. A recoverable Git commit/checkpoint is created for the working milestone.

Do not mark a feature complete merely because code was generated or a screen looks finished.
