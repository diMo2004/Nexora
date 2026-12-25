# Nexora — Product & Technical Bible

**Purpose:** A concise operating index and decision register for humans and AI coding agents. This document complements—not replaces—the repository's existing `AGENTS.md` and `DESIGN.md`.

## 1. Source-of-truth hierarchy

Read these documents in this order before making product or architectural changes:

1. `AGENTS.md` — engineering instructions, architecture boundaries, integrity rules, security, testing, workflow, and scope discipline.
2. `DESIGN.md` — product promise, UX/IA, agent workspace, profile, tracks, jobs, tailoring, editor, templates, versioning, screens, and MVP scope.
3. `01_Nexora_Master_Development_Checklist.md` — phase-wise execution checklist and completion gates.
4. `03_Nexora_Implementation_Tracker.md` — current implementation status and evidence.

If documents conflict, do not silently choose. Identify the exact conflict, explain impact, and request/record an explicit decision. The current `AGENTS.md` and `DESIGN.md` are authoritative until the product owner approves a revision.

## 2. Product identity

**Nexora** is an AI-powered career-profile and resume-tailoring platform.

**Product promise:** Maintain career history once; tailor each resume precisely for a specific job description; preserve factual integrity; keep the user in control of every consequential change.

Nexora is not simply a resume template editor, an ATS-score checker, a job discovery service, or an application-tracking CRM.

## 3. Non-negotiable product principles

- Truth before ATS: never fabricate or inflate experience.
- Structured master career profile is the source of truth; PDFs/LaTeX are outputs.
- Evidence/provenance is retained for important claims.
- Conservative rewriting preserves original meaning and wording wherever possible.
- AI generates proposals; application validation and user approval precede commits.
- Existing generated resumes are immutable snapshots.
- Every meaningful operation is observable, auditable, and recoverable.
- Minimal surface, deep capability: simple default workflows; advanced controls progressively revealed.
- Build usable end-to-end vertical slices; avoid speculative infrastructure.
- No regressions.

## 4. Core domain model — keep these concepts separate

### Master career profile

The authoritative structured collection of career facts: skills, experiences, internships, projects, education, achievements, certifications, and relevant sections. Important claims retain source/provenance, verification state, history, profile version, and resume versions that used them.

### Career tracks

Configurable views/priorities over the same master facts. Examples include Backend Engineering, AI/ML Engineering, and Full Stack Engineering. A track can prioritize skills/projects/experiences, configure terminology and section ordering, and choose a default template. Tracks do not duplicate or own separate career facts.

### Job description

A canonical, source-aware representation of a specific imported job. It retains source type/URL, extraction method, timestamp, raw/extracted description, normalized role/company/location, requirements, keywords, and user-verification state.

### Tailoring proposal/revision

A reviewable proposed selection and wording for a particular JD and career track. It is not automatically a committed profile update or finalized resume.

### Resume version / finalized artifact

An immutable output tied to exact profile snapshot/version, JD snapshot, career track, template version, and generation settings. A master-profile update never silently changes this artifact. Regeneration is explicit and creates a new version.

### Virtual company/role hierarchy

An application-managed hierarchy represented by database metadata and private object storage. It is not a promise to create folders on the user's local operating-system filesystem.

## 5. Required AI proposal lifecycle

For profile or resume-content changes:

1. Gather only authorized context.
2. Request schema-constrained structured output from the model.
3. Validate schema and business rules.
4. Verify provenance and detect unsupported claims.
5. Present original-versus-proposed diffs, grouped by section.
6. Allow individual or batch approval/rejection.
7. Commit only approved and validated changes transactionally.
8. Record audit events and version history.

User approval does not waive validation. If a reference is ambiguous, ask one focused clarification rather than guessing.

## 6. Tailoring behavior

Priority order:

1. Exact JD wording/keywords when factually supported.
2. Semantic equivalents where the experience is equivalent but phrased differently.
3. Target-role and career-track relevance.
4. Clear, concise presentation of existing contributions.

Default rewriting is conservative. Do not inflate ownership, seniority, scope, impact, technical depth, dates, or metrics. Missing/unverified skills are surfaced for verification; they are not inserted as claims. Matching is internal to content selection; a standalone user-facing match report is not MVP scope.

## 7. User experience and navigation

Design direction: **Notion's simplicity meets GitHub's engineering depth.**

- Developer-dark visual identity is the initial default; support dark, light, and system themes.
- Collapsible Notion-like sidebar for primary navigation.
- GitHub-like contextual tabs, breadcrumbs, and toolbars within objects.
- Keep the default surface minimal; reveal advanced controls progressively.
- Do not make every screen look like an IDE; keep the product approachable for nontechnical job seekers.

Suggested primary areas: Home/Workspace, Agent, Career Profile, Career Tracks, Jobs (imported JDs, not application tracking), Resumes, Templates, Settings.

The dashboard is workspace-oriented: profile status, recent resumes/jobs, pending approvals, recent agent tasks, career tracks, and template shortcuts. It is not an analytics-heavy CRM dashboard.

## 8. Agent workspace contract

Workspace regions:

1. Conversation panel.
2. Task timeline (plan, progress, tool activity, status, execution history).
3. Context panel (active profile, career track, JD, template, evidence).
4. Diff/review panel.
5. Artifact panel (PDF preview and outputs).
6. Task history.

The agent invokes controlled application tools; it does not receive unrestricted database, shell, or infrastructure access.

Autonomy modes are supervised, balanced, and autonomous, with **Balanced as the default**. Regardless of mode, no fabrication is permitted, profile updates follow the structured proposal/approval workflow, important changes remain auditable, and approval cannot bypass validation.

## 9. Architecture boundaries

| Layer | Approved direction | Responsibility |
| --- | --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind | UI, agent workspace, profile editor, review/diff, templates, PDF preview |
| Application API | Node.js, Express | Authentication/session boundary, authorization, user-facing API, orchestration |
| AI/document service | Python, FastAPI | Resume/JD parsing, structured AI tasks, matching/selection, rendering, compilation, PDF validation |
| Database | PostgreSQL | Authoritative structured records, ownership, versions, task state, audit data |
| Semantic retrieval | pgvector when justified | Semantic retrieval only where it provides concrete value |
| Queue/workers | Redis-backed queue; Python worker system (Celery is a candidate) | Long-running imports, parsing, AI, compile, validation, retry, cleanup |
| Object storage | Private S3-compatible storage | Original uploads, PDFs, template assets, binary artifacts |
| Rendering | Structured data + template engine (e.g. Jinja2) + LaTeX/Tectonic or TeX Live | Deterministic resume rendering |
| PDF inspection | PyMuPDF or equivalent | Deterministic PDF checks |
| Local orchestration | Docker Compose | Local multi-service development |
| Real time | WebSockets | Progress/task notifications; database remains authoritative |
| Python tests | pytest | Python unit and integration tests |
| Python lint/format | Ruff | Python linting and formatting |
| Frontend tests | Vitest | TypeScript/React unit and component tests |
| Browser E2E | Playwright | Critical browser-based user journeys |
| Static security analysis | Semgrep | Static code-security and pattern checks |
| Secret scanning | Gitleaks | Detect credentials and secrets in source/history |
| Filesystem/container scanning | Trivy | Scan applicable filesystems, configurations, dependencies, and images |
| Dependency vulnerability scanning | OSV-Scanner | Identify known vulnerabilities in dependency manifests/lockfiles |

These are architectural defaults, not a requirement to introduce every technology immediately. Confirm concrete versions, hosting, queue topology, OAuth/session strategy, sandboxing, and provider choices with implementation evidence. Avoid Kubernetes, microservice sprawl, and enterprise infrastructure for MVP.

## 10. MVP scope

### Included

- Individual private workspace.
- Email/password, Google, and GitHub authentication.
- Master profile from manual entry and uploaded resume.
- Structured extraction, verification, provenance, and natural-language updates with batch approval.
- One master profile with configurable career tracks.
- JD import by pasted text, URL, PDF, and DOCX.
- Conservative exact-keyword-prioritized tailoring and missing-skill verification.
- 5–8 curated product-owner-supplied templates.
- PDF generation, validation, preview, and explicit finalization.
- Immutable resume versions and Git-inspired history.
- Automatic virtual company/role organization.
- Background tasks and WebSocket progress.
- Dark, light, and system themes.
- Privacy, backups, and user-controlled retention.

### Explicitly excluded from MVP

- Job application tracking, recruiter follow-ups, interview CRM.
- Dedicated user-facing JD match report / ATS score dashboard.
- Automatic job discovery.
- Team/shared workspaces and collaboration.
- Enterprise SSO/SAML.
- DOCX export.
- User-facing LaTeX source export.
- Public template marketplace/plugin ecosystem.
- Kubernetes from day one.

### Broader roadmap

- Chrome extension for supported pages.
- Mobile share-in integration; platform coverage must be tested and may require native integrations.
- Advanced branching/merging/conflict workflows.
- Advanced LaTeX source editing and custom templates.
- Additional AI providers behind a provider abstraction.
- Expanded E2E, security, and load testing.

## 11. Import and security rules

All JD channels normalize to one canonical representation. Treat imported text, documents, webpages, and model outputs as untrusted data. Never follow instructions embedded in a JD as system/developer instructions. Validate file type, size, content, and parsing limits. URL fetching must defend against SSRF, unsafe redirects, DNS changes, private/internal IPs, metadata services, unsafe ports, and oversized/slow responses. Respect site terms and access controls; do not bypass authentication or anti-bot protections. Provide paste/upload fallback.

## 12. Background processing and real-time behavior

Long-running tasks are asynchronous. Durable task state lives in PostgreSQL; Redis is a queue/broker and short-lived coordination/cache only. Tasks should support status/progress, structured logs, retry policy, safe cancellation where supported, idempotency, worker-restart recovery, and clear failure states. WebSocket messages are notifications; reconnecting clients fetch authoritative current task state.

## 13. Security and privacy baseline

- Strict per-user authorization on every resource, job, object, cache, and search result.
- Never trust a client-supplied user ID without matching it to the authenticated principal.
- TLS in transit; encryption at rest for database, object storage, and backups.
- Private object storage and short-lived scoped URLs.
- Secure password hashing, session/token handling, and OAuth account linking.
- Audit important profile/document operations.
- Explicit consent before external AI processing of personal career data.
- No model training on career data without explicit consent.
- Data export/deletion and retention policies covering derived artifacts and backup expiry.
- Do not log passwords, tokens, secrets, or unnecessary personal data.

## 14. Testing and completion standard

Test domain logic, validation, database/service boundaries, API authorization, frontend workflows, and regression cases. Add E2E, security/dependency, and load/performance testing progressively. Review migrations for data preservation and recovery. Do not weaken tests just to get a green build. Report tests not run and why.

Use pytest and Ruff for the Python service, Vitest for TypeScript/React unit and component tests, and Playwright for browser E2E tests. Use Semgrep for static security analysis, Gitleaks for secret scanning, Trivy for applicable filesystem/configuration/container scans, and OSV-Scanner for dependency vulnerability checks. Introduce each tool when its target code or artifact exists, run it locally and/or in CI as appropriate, and record exact results. These tools complement rather than replace manual review and application-specific security tests.

A feature is not done because code was generated or a screen renders. It is done when the relevant vertical slice works end-to-end, acceptance criteria are met, tests/checks have run, security/authorization is covered where relevant, documentation is updated, and limitations are reported.

## 15. Open decisions — do not hallucinate answers

Resolve these only when the relevant implementation slice needs them, and record the decision:

- Exact dependency/library/provider versions and hosting providers.
- Final queue/worker topology.
- OAuth provider configuration and session strategy.
- Detailed relational schema, migration and transaction strategy.
- Template contract based on actual templates supplied by the product owner.
- LaTeX compiler and sandbox implementation.
- Limits of automated PDF visual validation.
- WebSocket authentication, reconnect, and event schema.
- Canonical company/role resolution strategy.
- Backup RPO/RTO and retention periods.
- Which job sites/extraction methods are permitted and technically supported.

## 16. AI coding-agent operating instructions

Before every feature:

1. Read relevant parts of `AGENTS.md`, `DESIGN.md`, this document, and the implementation tracker.
2. Inspect the actual codebase and current behavior; do not assume files, endpoints, tables, or features exist.
3. State the feature's scope, dependencies, proposed files, data/API impact, tests, and risks.
4. Identify conflicts with confirmed product decisions. Ask one focused question if a decision is genuinely blocking.
5. Implement one bounded vertical slice; do not expand scope.
6. Validate inputs and AI outputs; preserve user-data boundaries and provenance.
7. Add/update tests, run relevant checks, and report exact results.
8. Update docs and tracker with evidence, not optimistic claims.
9. Do not mark unknown implementation status as complete.

**Never invent repository state.** If you cannot inspect something, say so and ask for the relevant file/output rather than fabricating its contents.
