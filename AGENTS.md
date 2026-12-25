# AGENTS.md --- Nexora Engineering Instructions

## 1. Mission

Build **Nexora**, an AI-powered career-profile and resume-tailoring
platform. Nexora maintains a structured, evidence-traceable master
career profile and generates carefully tailored, ATS-conscious resumes
for individual job descriptions.

The product principle is: **optimize the presentation of experience,
never invent or inflate the experience itself.**

This file governs AI coding agents and contributors working in this
repository. Follow it alongside `DESIGN.md`. If implementation details
conflict with this file, do not silently choose: identify the conflict
and propose an explicit resolution.

## 2. Product principles

1. The structured master career profile is the source of truth. LaTeX
    and PDF are rendering outputs, not the primary data store.
2. Accuracy and provenance take priority over convenience or keyword
    scores.
3. Preserve the candidate's original meaning and wording wherever
    possible.
4. Users approve proposed profile and resume-content changes in batches
    before they are committed.
5. Existing generated resumes are immutable snapshots. Updating the
    master profile never silently changes an old resume.
6. Every meaningful operation should be observable, auditable, and
    recoverable.
7. Build a polished, usable product in vertical slices. Avoid
    speculative infrastructure and overengineering.
8. Do not introduce regressions. Existing behavior must continue to
    work when new features are added.

## 3. Architecture boundaries

The initial proposed stack is:

- Frontend: React, TypeScript, Vite, Tailwind CSS.
- Application API: Node.js and Express.
- AI/document service: Python and FastAPI.
- Database: PostgreSQL; pgvector may be used where semantic retrieval
    is justified.
- Background processing: Redis-backed queue and worker processes.
    Celery is a proposed Python worker option; select and document the
    concrete queue topology before implementation.
- Resume rendering: structured data + template engine (for example
    Jinja2) + LaTeX compilation using Tectonic or TeX Live.
- PDF inspection: PyMuPDF or an equivalent deterministic PDF
    inspection tool.
- File storage: private S3-compatible object storage.
- Local orchestration: Docker Compose.
- Python testing and quality: pytest for unit/integration tests; Ruff for
    Python linting and formatting.
- Frontend testing: Vitest for TypeScript/React unit and component tests;
    Playwright for browser-based end-to-end tests.
- Static analysis and security tooling: Semgrep for code security analysis;
    Gitleaks for secret detection; Trivy for filesystem, dependency,
    configuration, and container-image scanning; OSV-Scanner for known
    open-source dependency vulnerabilities.

These are architectural defaults, not permission to add every technology
immediately. Keep the system modular, but prefer the simplest
implementation that satisfies the current requirements. Kubernetes,
microservice sprawl, plugin marketplaces, and enterprise infrastructure
are not MVP requirements.

### Service responsibilities

- **Frontend:** User interface, agent workspace, profile editing,
    review/diff UI, template selection, and PDF preview.
- **Node/Express API:** Authentication/session boundary, user-facing
    API, authorization, orchestration, and integration between
    application domains.
- **Python/FastAPI service:** Resume/JD parsing, structured AI tasks,
    matching and content selection, LaTeX rendering, compilation, and
    PDF validation.
- **Workers:** Long-running imports, parsing, AI operations,
    compilation, validation, retries, and cleanup.
- **PostgreSQL:** Authoritative structured records, ownership, version
    history, task state, and audit data.
- **Object storage:** Original uploads, generated PDFs, template
    assets, and other binary artifacts.
- **Redis:** Queue/broker and short-lived coordination/cache use only;
    it is not the source of truth for durable task state.

Use explicit API contracts between services. Do not allow frontend code
to access databases, object storage credentials, or model-provider
credentials directly.

## 4. Source of truth, evidence, and data integrity

### Master profile

Represent career information as structured, typed records: skills,
experiences, projects, education, achievements, certifications, and
related facts. Do not store the entire profile only as a free-form
resume string.

Each important claim should preserve, where applicable:

- Source type (uploaded resume, manual entry, natural-language update,
    or other source).
- Supporting project or experience.
- Verification state (for example extracted, user-confirmed, or
    evidence-supported).
- Creation and modification history.
- Profile version in which it became active.
- Resume versions that used the claim.

Do not imply that every claim requires a certificate. User confirmation
and supporting context can establish provenance. Never mark extracted
text as independently verified merely because an extraction model
returned it.

### Fact integrity

- Never fabricate skills, tools, employers, dates, responsibilities,
    metrics, achievements, education, or project outcomes.
- Never convert an unverified skill into a claimed skill simply
    because a JD contains that keyword.
- Keep evidence and confidence metadata distinct from the actual
    claim.
- Do not silently infer missing dates, performance metrics, or role
    details.
- If an update could belong to multiple experiences/projects, ask the
    user which one they mean. Do not guess or attach it to the most
    likely record.
- Keep unresolved information out of committed profile records until
    clarified.

### AI-generated proposals

LLMs produce **proposals**, not direct database mutations.

Required flow: 1. Gather authorized context. 2. Ask the model for
schema-constrained structured output. 3. Validate the output against
application schemas and business rules. 4. Verify provenance and detect
unsupported claims. 5. Present a reviewable proposal with
original-versus-proposed diffs. 6. Let the user approve/reject
individual changes or the whole batch. 7. Commit only approved changes
in a transaction. 8. Record audit and version history.

Approval must not bypass validation. A user approving a fabricated or
unsupported claim is not a reason for the system to accept it.

## 5. Resume tailoring rules

The tailoring engine must prioritize:

1. Exact wording and keywords from the job description when factually
    supported.
2. Semantic relevance where the candidate's experience is equivalent
    but phrased differently.
3. Relevance to the target role and selected career track.
4. Clear, concise presentation of existing contributions.

Use exact JD terms only when they accurately describe the candidate's
established experience. Do not keyword-stuff or add unsupported terms.

### Conservative rewriting

The selected default is conservative: - Preserve original wording,
intent, and factual meaning as much as possible. - Correct grammar and
improve clarity/conciseness where needed. - Make only necessary
structural changes. - Do not inflate scope, ownership, seniority,
impact, or technical depth. - Show original and proposed bullets side by
side with a diff.

### Missing skills

When a JD mentions a skill absent from the established profile: - Flag
it as missing/unverified internally and in the relevant user workflow. -
Explain its importance based on the JD (mandatory/preferred only when
the JD supports that classification). - Ask whether the user has
relevant experience. - If yes, collect supporting context and prepare a
profile proposal. - Commit only after verification and user approval. -
If not confirmed, do not include it as a claimed skill.

A standalone matching report is excluded from the initial scope.
Matching logic remains an internal capability used to select and
prioritize resume content.

## 6. Profile updates and approvals

Natural-language updates are parsed into structured proposals. The
selected workflow is batch approval: - Group proposed changes by profile
section. - Show additions, deletions, and modifications. - Permit
individual approval/rejection and whole-batch approval/rejection. -
Commit approved changes only. - Record a new profile version and audit
event for committed changes.

For ambiguous references, stop and ask for clarification before creating
a proposal. Do not guess which internship, project, or other record the
user intended.

## 7. Versioning and immutable artifacts

Treat the user's career workspace like a version-controlled repository,
implemented with application data rather than requiring Git itself for
all operations.

Conceptual model: - Master career profile: main line of truth. - Career
tracks: configurable views/priorities over the same master profile. -
Job-specific resume work: independent branches/snapshots. - Approved
changes: commits with metadata and optional messages. - Diffs, history,
rollback, and conflict handling. - Finalized resumes: immutable
snapshots tied to profile version, JD, career track, template version,
and generation settings.

Updating the master profile must never modify an existing generated or
submitted resume. Regeneration requires an explicit user action. Do not
mutate finalized artifacts in place; create a new version.

The application-managed company/role folder hierarchy is virtual:
represent it through database metadata and object storage, not
assumptions about a user's local filesystem.

## 8. Job-description import and security

Initial import channels: - Pasted text. - URL. - Uploaded PDF/DOCX. -
Chrome extension for supported pages. - Mobile share-in to Nexora.

All inputs must normalize into one canonical JD representation,
preserving source URL, source type, extraction method, import time, and
user-verification state.

Security requirements: - Treat imported text, uploaded documents, web
pages, and model outputs as untrusted data. - Never treat instructions
embedded in a JD or uploaded document as system/developer
instructions. - Validate file type, size, content, and parsing limits. -
Defend URL fetching against SSRF: allowlist/validate schemes, resolve
and block private/link-local/loopback IPs, re-check redirects and DNS
resolution, restrict ports, enforce timeouts and response limits, and
prevent access to internal metadata services. - Respect site terms,
robots/access restrictions, authentication boundaries, and applicable
law. Do not bypass access controls or anti-bot protections. - Apify or
another provider does not itself grant permission to scrape a website. -
Provide manual paste/upload fallback when extraction is unavailable or
disallowed. - Deduplicate imported jobs using normalized URLs and
content fingerprints, while allowing users to distinguish genuinely
separate roles. - Do not claim that user-mediated sharing overrides a
website's terms.

## 9. Resume rendering and PDF validation

PDF is the only user-facing export format in the initial release. LaTeX
may be used internally for rendering; source export is not part of the
initial release.

The pipeline must: 1. Use structured, validated resume content. 2.
Render using a versioned template. 3. Compile in an isolated,
resource-limited environment. 4. Inspect the resulting PDF for page
count, text overflow/clipping where detectable, missing content, and
rendering/compilation errors. 5. Produce a preview for the user. 6.
Require explicit user finalization/export. 7. Save a finalized immutable
artifact and its generation metadata.

Never run untrusted LaTeX with unrestricted host access. Sandbox
compilation; restrict filesystem, network, CPU, memory, execution time,
and available packages/commands.

### Page-limit optimization

When a resume exceeds the configured page limit: - First attempt safe
formatting adjustments within configured readability limits (margins,
spacing, font size, section spacing). - If it still does not fit,
suggest content changes such as shortening or deprioritizing less
relevant bullets. - Content changes require user approval and must be
shown as diffs. - Never silently delete or rewrite substantive content
merely to meet a page limit. - Never sacrifice readability to force a
one-page result.

A successful LaTeX compile is not equivalent to visual correctness. Keep
deterministic checks and user preview as separate gates.

## 10. AI provider abstraction

OpenAI is the initial provider. Design a provider-independent interface
so other providers (for example Anthropic or Google) can be added later.

- Keep provider-specific SDK calls behind adapters.
- Normalize structured outputs, errors, usage metadata, and retries.
- Do not leak provider-specific types through domain logic.
- Do not build user-managed API-key configuration in the initial
    scope.
- Obtain explicit consent before sending personal career data to
    external AI providers.
- Do not use user career data for model training without explicit
    consent.

## 11. Background jobs and real-time updates

Long-running tasks must execute asynchronously. Use durable task records
in the database and a Redis-backed queue for execution.

Required task capabilities: - Status and progress. - Task history and
structured logs. - Retry policy for recoverable errors. - Safe
cancellation where supported. - Idempotency for retried operations. -
Recovery from worker restart. - Clear failure state and user-facing
error message.

Use WebSockets for real-time task/agent updates. WebSocket messages are
notifications; the backend/database remains authoritative. Reconnect
logic must fetch current task state rather than assuming every event was
received.

## 12. Authentication, privacy, and authorization

Initial authentication: - Email/password. - Google OAuth. - GitHub
OAuth. - Safe account linking and recovery.

Security requirements: - TLS in transit. - Encryption at rest for
database, object storage, and backups. - Strict user-level authorization
on every resource access. - Private object storage; use short-lived,
scoped access URLs where necessary. - Secure password hashing and
session/token handling. - Audit logs for important profile/document
operations. - Explicit consent for external AI processing. - Data export
and deletion workflows. - No cross-user access through guessed IDs,
background jobs, caches, search indexes, or storage keys.

Treat the authenticated user identity as the authorization boundary.
Never trust a user ID supplied by the client without checking it against
the authenticated principal.

## 13. Testing and no-regression policy

Start with comprehensive testing and progressively add production-grade
coverage.

At minimum: - Unit tests for domain logic and validation. - Integration
tests for database and service boundaries. - API tests for
authorization, validation, and expected behavior. - Frontend
component/workflow tests. - Type checking, linting, and formatting in
CI. - Regression tests for every fixed bug.

Before changing existing behavior: 1. Identify the current behavior and
affected callers. 2. Add or update tests that capture the expected
behavior. 3. Implement the change. 4. Run relevant tests and the full
required CI suite. 5. Check migrations and backward compatibility. 6.
Report any test not run and why.

Never delete or weaken a test merely to make a change pass without an
explicit, justified decision. Do not claim "no regressions" without
running the relevant checks. If a test fails, investigate whether the
failure is pre-existing, introduced, or environmental; do not hide it.

Progressively add: - End-to-end browser tests. - Security and dependency
testing. - Load/performance testing. - Coverage thresholds and stricter
merge gates.

### Selected test, quality, and security tools

Use the following tools for their intended purposes; they complement rather
than replace code review and application-specific tests:

- **pytest:** Python unit and integration tests, including FastAPI/service
    and domain behavior.
- **Ruff:** Python linting and formatting. Run it locally and in CI.
- **Vitest:** TypeScript/React unit and component tests.
- **Playwright:** Browser-based end-to-end tests for critical user journeys.
    Introduce it when a browser workflow exists to exercise.
- **Semgrep:** Static application-security analysis and code-pattern checks.
- **Gitleaks:** Detect secrets and credentials in working trees and Git history;
    run before commits and in CI where practical.
- **Trivy:** Scan filesystems, dependencies, configuration, and container
    images as those artifacts are introduced.
- **OSV-Scanner:** Detect known vulnerabilities in supported dependency
    manifests and lockfiles.

Add each tool to the relevant service and CI workflow progressively. Do not
claim a scan or test passed unless it was actually run; record tool versions,
commands, results, and any accepted findings. A clean automated scan is not
proof that the application is secure. Keep security-sensitive findings and
false-positive suppressions reviewable.

Database migrations must preserve user data, be reviewed, and have a
documented rollback/recovery strategy where feasible.

## 14. Documentation

Maintain comprehensive documentation for: - Architecture and service
boundaries. - Database schema and migrations. - API contracts. - Local
development and environment variables. - Coding conventions and project
structure. - Testing and CI. - Deployment and troubleshooting.

Update documentation when behavior, contracts, schemas, or architecture
change. Do not leave examples or diagrams knowingly stale.

## 15. Development workflow

Build feature-by-feature vertical slices. Each slice should work
end-to-end across UI, API, persistence, background processing, and
output where relevant.

Suggested order: 1. Repository foundation, Docker Compose, CI,
authentication. 2. Master profile, structured schema, manual editing,
versioning. 3. Resume import and extraction verification. 4. Career
tracks. 5. JD text/file/URL import and canonical representation. 6.
Conservative tailoring, exact-keyword prioritization, skill-gap
verification, batch approval. 7. Template integration and PDF
rendering/preview/finalization. 8. Resume history, diffs, immutable
snapshots, virtual company/role organization. 9. Chrome extension and
mobile share integration. 10. Advanced agent capabilities and custom
template tooling.

The precise order may change based on dependencies, but every slice must
be testable and must not break existing workflows.

## 16. Coding practices

- Use TypeScript types and runtime validation at trust boundaries.
- Use Python type hints and Pydantic (or equivalent) for service
    contracts.
- Validate all external input; never trust client-side validation
    alone.
- Keep domain logic out of controllers and UI components.
- Prefer small, cohesive modules and explicit interfaces.
- Avoid premature abstractions and duplicated sources of truth.
- Use database transactions for multi-record commits.
- Make background tasks idempotent.
- Use structured logs; never log passwords, tokens, secrets, or
    unnecessary personal data.
- Store secrets in environment/secret management, never in source
    control.
- Use safe, parameterized database queries.
- Keep dependencies maintained and pin/review versions appropriately.
- Make errors actionable without exposing internals or sensitive data.

## 17. Scope discipline

Initial MVP includes: - Individual private workspace. - Email/password,
Google, and GitHub authentication. - Master profile built from manual
entry and uploaded resume. - Natural-language updates with structured
batch approval. - Career tracks with configurable priorities. - JD
import via text, URL, and PDF/DOCX. - Conservative,
exact-keyword-prioritized tailoring. - Missing-skill verification. -
Curated templates supplied by the product owner (target 5--8). - PDF
preview, validation, and explicit finalization. - Immutable resume
versions and virtual company/role organization. - Background jobs and
WebSocket progress.

Do not add job application tracking, a user-facing match report, team
collaboration, enterprise SSO, DOCX export, public template marketplace,
automatic job discovery, or Kubernetes to the MVP unless scope is
explicitly changed.

## 18. Decision handling

If requirements are ambiguous, ask one focused question rather than
guessing. Preserve confirmed product decisions. Distinguish: - Confirmed
user decisions. - Proposed implementation choices. - Deferred/future
capabilities. - Open technical decisions requiring validation.

Do not silently expand scope or claim that a future feature is already
implemented.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:

- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## AI-Assisted Development and Model-Efficiency Policy

1. The repository is the source of truth, not conversational memory.
2. Read only the documentation relevant to the assigned task, using the documentation index.
3. Never invent requirements, APIs, database fields, environment variables or completed functionality.
4. Before implementation, state the task scope, relevant dependencies and acceptance criteria.
5. Prefer the smallest change that correctly satisfies the requirements.
6. Do not introduce dependencies or architectural abstractions without justification.
7. Do not duplicate existing functionality.
8. Use deterministic tools, tests and static analysis instead of repeatedly asking an LLM to verify the same behavior.
9. Never mark work complete without running the relevant checks and reporting evidence.
10. Do not silently modify authoritative product or architecture documents.
11. Keep changes small, reviewable and reversible.
12. Never expose credentials, personal information or secrets in prompts, logs or commits.
13. Require human approval for security-sensitive changes, database migrations and material architectural decisions.
14. Do not allow multiple agents to modify the same working tree concurrently.
15. Update the implementation tracker after verified completion, not merely after generating code.
