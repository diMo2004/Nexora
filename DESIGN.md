# DESIGN.md --- Nexora Product & System Design

## 1. Product overview

**Product:** Nexora\
**Category:** AI-powered career profile and resume management platform.

Nexora helps an individual maintain a structured master career profile
and create carefully tailored resumes for specific job descriptions. It
combines a guided, agent-centric workflow with direct editing,
reviewable diffs, immutable versions, and reliable PDF generation.

**Product promise:** Maintain your career history once. Tailor each
resume with precision, preserve factual integrity, and stay in control
of every change.

### Core differentiators

-   Structured career profile as the source of truth.
-   Evidence/provenance attached to important career claims.
-   Exact JD keyword prioritization, balanced with semantic relevance.
-   Conservative rewriting that preserves the candidate's original
    meaning.
-   Missing-skill detection and user verification.
-   Deterministic template rendering and PDF validation.
-   Git-inspired history, diffs, rollback, and immutable resume
    snapshots.
-   Agent workspace with visible progress and approval controls.
-   Automatic organization by company and role.

## 2. Product principles

1.  **Truth before ATS:** Never fabricate or inflate a candidate's
    experience to improve keyword coverage.
2.  **Structured source of truth:** Profile facts live in structured
    records; PDF/LaTeX are generated outputs.
3.  **Conservative tailoring:** Improve presentation without changing
    the underlying claim.
4.  **Human approval:** AI proposes; the user approves; the system
    commits.
5.  **Immutable outputs:** A generated resume remains unchanged when the
    master profile changes.
6.  **Visible automation:** Agent actions, progress, proposals, and
    results are inspectable.
7.  **Minimal surface, deep capability:** Simple default workflows with
    advanced controls revealed progressively.
8.  **No regressions:** New functionality must preserve existing working
    behavior.

## 3. Target users and workspace model

Nexora serves both general job seekers and technical professionals. The
default experience should be approachable without hiding advanced
functionality.

Initial product is **individual-only**: - One private workspace per
account. - No team workspaces, shared editing, recruiter accounts, or
organization administration in the MVP. - Strict user-level data
isolation.

## 4. Information architecture

### Primary navigation

Use a hybrid navigation model: - Notion-like collapsible sidebar for
primary areas. - GitHub-like contextual tabs, breadcrumbs, and toolbars
within workspaces. - Agent workspace is prominent and agent-centric. -
Traditional pages remain available for direct manipulation.

Suggested top-level areas: - Home / Workspace - Agent - Career Profile -
Career Tracks - Jobs (imported job descriptions, not application
tracking) - Resumes - Templates - Settings

Avoid turning Nexora into an application-tracking CRM. Job application
status, recruiter follow-ups, and interview tracking are out of initial
scope.

### Dashboard

Workspace-oriented rather than analytics-heavy. Prioritize: - Master
profile status and entry points. - Resume workspace and recent generated
documents. - Imported job descriptions. - Recent activity and pending
approvals. - Career tracks and template shortcuts.

Analytics, if added later, should appear where useful rather than
dominating the dashboard.

## 5. Visual and interaction design

### Visual identity

Selected direction: developer dark. - GitHub-inspired dark surfaces. -
Muted borders and neutral backgrounds. - Restrained green and blue
accents. - Technical but highly readable typography. - Minimal shadows
and gradients. - Clear information hierarchy and dense-but-readable work
surfaces.

### Themes

Support: - Dark (initial default). - Light. - System preference.

Persist the user's theme preference and ensure all components work in
all themes.

### Design philosophy

**"Notion's simplicity meets GitHub's engineering depth."**

Keep the default surface minimal. Reveal advanced controls when needed.
Avoid making every screen look like a developer IDE; the product must
remain usable for nontechnical job seekers.

### Navigation patterns

-   Collapsible sidebar.
-   Contextual tabs inside a profile, job, resume, or template.
-   Breadcrumbs for nested company/role locations.
-   Contextual toolbars for actions relevant to the current object.
-   Clear pending, approved, failed, and finalized states.

## 6. Agent workspace

The agent is the primary interaction model for complex tasks, with a
dedicated workspace.

### Workspace regions

1.  **Conversation panel:** User instructions and contextual follow-up.
2.  **Task timeline:** Current plan, progress, tool activity, status,
    and execution history.
3.  **Context panel:** Active profile, career track, job description,
    template, and relevant evidence.
4.  **Diff/review panel:** Original versus proposed changes, grouped by
    section.
5.  **Artifact panel:** PDF previews and generated outputs.
6.  **Task history:** Reopen prior operations and inspect outcomes.

The agent should plan and invoke controlled application tools, not
receive unrestricted database, shell, or infrastructure access.

### Autonomy and approval

The product concept supports configurable autonomy: - **Supervised:**
Approval before every meaningful modification. - **Balanced:** Agent
independently analyzes and prepares; approval is required before
important commits. - **Autonomous:** Pre-authorized operations may
execute independently with logs and rollback.

The default is Balanced. Fine-grained permissions may cover reading
profile data, preparing profile changes, rewriting bullets, reordering
sections, generating resume versions, formatting, and exporting.

Regardless of autonomy setting: - No mode permits fabrication. - Profile
updates follow the structured proposal/approval workflow selected for
the product. - Important changes remain auditable. - Approval never
bypasses evidence and schema validation.

### Persistent agent preferences

Retain user-approved preferences such as writing style, formatting,
career-track instructions, templates, and recurring tailoring
preferences. Keep agent preferences separate from career facts. A prior
conversation is not authorization to change profile data.

## 7. Master career profile

The master career profile is the single structured source of truth.

### Suggested profile domains

-   Personal/professional headline and contact details.
-   Skills and technologies.
-   Work experience and internships.
-   Projects.
-   Education.
-   Achievements.
-   Certifications.
-   Publications/research, if relevant.
-   Additional structured sections as needed.

### Provenance and verification

For important claims, store: - Source (uploaded resume, manual entry,
natural-language update, etc.). - Supporting project/experience. -
Verification status. - Change history and timestamps. - Profile
version. - Resume versions that used the claim.

Do not require documentary certificates for every fact. User
confirmation and supporting context can be valid provenance. Clearly
distinguish extracted, user-confirmed, and independently
evidence-supported information.

### Profile creation

Support: 1. Manual structured entry. 2. Upload existing resume and
extract content. 3. Combined import and manual completion.

Extracted data is provisional until reviewed/verified. Preserve the
original uploaded resume as a source reference according to the user's
retention choices.

### Natural-language updates

Example: "Add my new internship at Google. I worked on backend APIs
using Node.js."

Workflow: 1. Parse intent and extract structured fields. 2. Identify
target profile records. 3. If a reference is ambiguous (for example,
multiple internships), ask the user which record they mean. 4. Validate
fields and provenance. 5. Present a grouped change proposal. 6. Allow
individual or batch approval/rejection. 7. Commit approved changes and
create a new profile version.

Never guess the target record when ambiguous.

## 8. Career tracks

Maintain one master profile, with multiple configurable career tracks.
Tracks do not duplicate or independently own career facts.

Example tracks: - Backend Engineering. - AI/ML Engineering. - Full Stack
Engineering.

Each track can configure: - Preferred skills and technologies. -
Preferred projects and experiences. - Experience priorities. - Resume
section ordering. - Role-specific keywords and terminology. - Default
template.

Track configuration influences selection and presentation. All factual
content must come from the shared master profile.

Changes to the master profile become available to tracks, but old
generated resumes remain immutable.

## 9. Job description management

### Import channels

Initial MVP: - Paste JD text. - Import from URL. - Upload PDF/DOCX.

Broader product roadmap: - Chrome extension for supported pages. -
Mobile share-in from browser/share sheet.

The mobile experience may initially use a PWA/Web Share Target where
supported; native share extensions may be required for full platform
coverage. Do not promise identical behavior across all mobile operating
systems without implementation testing.

### Canonical job representation

Normalize each source to a shared structure, including: - Company name
and canonical identity where resolvable. - Role/title. - Location/work
mode where present. - Full description. - Responsibilities. - Required
and preferred qualifications where extractable. - Skills/keywords. -
Source URL and source type. - Extraction method and import timestamp. -
User verification status.

Preserve the raw source or extracted original where retention settings
permit.

### Import safeguards

-   Respect applicable site terms, access restrictions, and law.
-   Do not bypass authentication or anti-bot protections.
-   An extraction provider does not grant scraping permission.
-   Use manual paste/file fallback when extraction is blocked or
    unavailable.
-   Protect URL fetching against SSRF, unsafe redirects, and internal
    network access.
-   Validate uploaded file type/size and parsing limits.
-   Detect duplicates while allowing distinct roles at the same company.

## 10. Resume tailoring engine

### Tailoring hierarchy

1.  Exact JD keywords and phrases when supported by the candidate's
    actual experience.
2.  Semantic equivalents and relevant experience even when wording
    differs.
3.  Role-specific importance and career-track priorities.
4.  Clear and concise presentation.

The exact JD wording receives priority, but unsupported keywords must
never be inserted as claims.

### Conservative rewriting

Default strategy is conservative: - Preserve original bullet wording and
intent as much as possible. - Improve clarity, grammar, and concision. -
Use exact JD terminology only where accurate. - Avoid unnecessary
restructuring and aggressive rewriting. - Show original and proposed
text with a diff.

### Missing-skill workflow

If the JD requires a skill not established in the profile: - Identify it
as missing/unverified. - Indicate mandatory/preferred status only when
the JD supports that distinction. - Ask whether the user has relevant
experience. - If confirmed, collect supporting project/experience
details and propose a profile update. - Commit only after verification
and approval. - Otherwise exclude it from claimed skills.

A separate user-facing JD match report is not required in the initial
scope. Matching and relevance analysis remain internal to content
selection and tailoring.

### Content selection

Select relevant skills, projects, and experiences using: - JD keyword
relevance. - Semantic similarity. - Career-track preferences. - Recency
and importance where appropriate. - Evidence/verification status.

Do not let an opaque score alone determine whether a claim is included.

## 11. Resume editor and review

Use a hybrid editor.

### Standard mode

-   Form/block-based content editing.
-   Drag-and-drop section ordering.
-   AI suggestions.
-   Live PDF preview.
-   Automatic formatting.

### Advanced mode

-   Structured JSON/content inspection.
-   Optional LaTeX source editing/customization.
-   Split-screen source and PDF preview.
-   Custom formatting controls.
-   Section configuration.
-   Version diffs.

Structured profile/resume data remains the source of truth. Advanced
LaTeX customization must not silently overwrite the master profile.

### Batch approval UI

Show changes grouped by section: - Original content. - Proposed
content. - Additions/deletions/modifications. - Evidence/source context
where useful.

Allow individual approval/rejection and whole-batch approval/rejection.
Commit only approved changes.

## 12. Templates and document generation

### Template library

Initial target: 5--8 curated, ATS-friendly templates supplied by the
product owner.

Users can select a template for each tailored resume. Build a consistent
template contract so templates share the same structured input model and
rendering/validation pipeline.

### Customization

Support: - Fonts and font sizes. - Margins and spacing. - Section
order. - Heading styles and colors. - Page limits. - Advanced custom
LaTeX templates/source, commands, and layouts. - Saving, importing,
exporting, and versioning personal templates.

Custom LaTeX compilation must be sandboxed. Template customization must
preserve validation and user preview.

### Output format

Initial user-facing export: **PDF only**. - LaTeX is an internal
rendering technology. - `.tex` download is not included in the initial
release. - DOCX can be considered later.

### Preview-first generation

1.  User approves proposed content changes.
2.  Generate structured resume snapshot.
3.  Render using selected versioned template.
4.  Compile PDF.
5.  Validate page count, overflow/clipping where detectable, and
    compilation/rendering errors.
6.  Present preview.
7.  User explicitly finalizes/exports.
8.  Save immutable artifact and metadata.

Compilation success alone is not sufficient. Visual preview is required
before finalization.

### Page-limit handling

If a resume exceeds its page limit: 1. Try safe formatting adjustments
within configured readability limits. 2. If still too long, suggest
shortening or deprioritizing less relevant content. 3. Present content
changes for approval using diffs. 4. Never silently delete content or
distort facts. 5. Never sacrifice readability to force a one-page
resume.

## 13. Version control and virtual file organization

### Git-inspired model

-   Career workspace resembles a repository.
-   Master profile is the main branch.
-   Job-specific resume work is represented as independent
    branches/snapshots.
-   Approved changes become commits.
-   Support history, diffs, rollback, conflict detection, and commit
    messages.
-   Finalized resume artifacts are immutable.

Keep these concepts distinct: - Master profile version. - Job
description version/snapshot. - Tailoring proposal/revision. - Finalized
resume version. - Template version.

A generated resume records the exact profile snapshot, JD, career track,
template version, and generation settings used.

### Virtual company/role directories

Automatically organize generated outputs by inferred company and role.

Example:

``` text
Nexora Workspace/
├── Google/
│   ├── Software Engineer Intern/
│   │   ├── Resume_v1.pdf
│   │   └── Job_Description.md
│   └── Backend Engineer Intern/
│       └── Resume_v1.pdf
└── Microsoft/
    └── AI Engineer Intern/
        └── Resume_v1.pdf
```

This is a virtual application-managed hierarchy backed by database
metadata and object storage, not necessarily physical OS directories.

Requirements: - Canonicalize company names and aliases where possible. -
Resolve role naming consistently. - Detect duplicate job imports. - Ask
when company/role identity is ambiguous. - Define a safe unclassified
location when company is missing. - Preserve version history and avoid
filename collisions.

Updating the master profile does not update these historical outputs.
Users explicitly request regeneration.

## 14. Application screens and navigation

Suggested areas:

### Home / Workspace

-   Master profile status.
-   Recent jobs and resumes.
-   Pending approvals.
-   Recent agent tasks.
-   Quick actions.

### Agent

-   Conversation.
-   Task timeline.
-   Context panel.
-   Diffs.
-   Artifact preview.
-   Task history.

### Career Profile

-   Structured sections.
-   Evidence/provenance.
-   Profile version history.
-   Manual editing and import.

### Career Tracks

-   Track list.
-   Preferences and priorities.
-   Default template and section order.

### Jobs

-   Import entry points.
-   Imported JD details.
-   Extraction/source metadata.
-   Duplicate detection.
-   No application status tracking in MVP.

### Resumes

-   Company/role virtual hierarchy.
-   Generated versions.
-   Preview/finalized state.
-   Diffs and rollback/history.

### Templates

-   Curated template library.
-   Preview and selection.
-   Advanced customization.

### Settings

-   Account/authentication.
-   Theme.
-   Privacy/consent.
-   Data export and deletion.
-   Agent preferences.

## 15. System architecture

### Proposed initial stack

  Layer                 Proposed technology
  --------------------- ---------------------------------------------
  Frontend              React, TypeScript, Vite
  Styling               Tailwind CSS
  Application API       Node.js, Express
  AI/document service   Python, FastAPI
  Database              PostgreSQL
  Semantic retrieval    pgvector where useful
  Queue/cache           Redis
  Background workers    Python worker system; Celery is a candidate
  Resume templates      Jinja2 or equivalent
  PDF rendering         LaTeX with Tectonic or TeX Live
  PDF inspection        PyMuPDF or equivalent
  Binary storage        Private S3-compatible object storage
  Local orchestration   Docker Compose
  Real-time             WebSockets
  Python tests          pytest
  Python lint/format    Ruff
  Frontend tests        Vitest
  Browser E2E tests     Playwright
  Static security      Semgrep
  Secret scanning       Gitleaks
  Filesystem/image scan Trivy
  Dependency scanning  OSV-Scanner

Confirm library/provider versions and operational choices during
implementation. Do not add all technologies before the relevant vertical
slice needs them.

### Logical components

-   Web frontend.
-   Chrome extension (roadmap).
-   Mobile share entry (roadmap).
-   Node application API.
-   Python AI/document service.
-   Background workers.
-   PostgreSQL.
-   Redis.
-   Object storage.
-   External AI provider adapter.

OpenAI is the initial AI provider. Keep a provider abstraction for
future Anthropic/Google integrations. Users do not configure their own
API keys in the initial scope.

### Background processing

Use asynchronous jobs for: - Resume parsing. - JD extraction. - AI
analysis and tailoring. - Template rendering. - PDF compilation and
validation.

Persist task state in the database. Redis supports queue execution.
WebSockets provide real-time task and agent updates. Reconnecting
clients must be able to fetch authoritative current state.

### Deployment

Initial deployment uses modular Docker containers orchestrated with
Docker Compose. Kubernetes and high-availability infrastructure are not
initial requirements.

## 16. Conceptual data model

A starting relational model may include:

-   `users`
-   `auth_identities` / linked OAuth identities
-   `candidate_profiles`
-   `profile_versions`
-   `skills`
-   `experiences`
-   `projects`
-   `education_records`
-   `achievements`
-   `certifications`
-   `evidence_sources`
-   `career_tracks`
-   `career_track_preferences`
-   `jobs`
-   `job_requirements` (if useful after parsing)
-   `resume_workspaces` or tailoring work records
-   `resume_versions`
-   `resume_items`
-   `templates`
-   `template_versions`
-   `generated_artifacts`
-   `background_tasks`
-   `audit_events`

This is a conceptual schema, not a mandate to create every table in the
first migration. Normalize only where it improves integrity and
queryability. Define ownership, foreign keys, indexes, and transaction
boundaries carefully.

## 17. Security, privacy, and data ownership

Nexora handles sensitive career and contact information.

Requirements: - TLS in transit. - Encryption at rest for databases,
object storage, and backups. - Strict per-user authorization and
isolation. - Private file storage and scoped access. - Secure password
hashing and OAuth account linking. - Audit logs for important
operations. - Explicit consent before sending personal profile data to
external AI providers. - No model training on user career data without
explicit consent. - Data export and deletion. - Retention by default,
with user-controlled deletion of individual files, versions, records, or
the entire account. - Deletion policy must cover derived artifacts and
backups with documented backup expiry behavior.

### Backups and recovery

-   Automated database backups.
-   Automated file/artifact backups.
-   Point-in-time database recovery where supported.
-   Backup integrity checks.
-   Documented restoration procedures.
-   Periodic restore tests.

A backup is not considered reliable until restoration has been tested.

## 18. Quality and reliability

Start with: - Unit tests. - Integration tests. - API tests. - Frontend
workflow/component tests. - Type checking, linting, formatting, and CI
checks.

Progressively add: - End-to-end browser tests. - Security testing. -
Load/performance testing. - Coverage thresholds and stricter merge
gates.

### Selected quality and security tooling

- **pytest:** Python unit and integration tests.
- **Ruff:** Python linting and formatting.
- **Vitest:** TypeScript/React unit and component tests.
- **Playwright:** Browser-based end-to-end tests for critical user journeys.
- **Semgrep:** Static application-security analysis.
- **Gitleaks:** Secret and credential scanning.
- **Trivy:** Filesystem, dependency, configuration, and container-image
    scanning as relevant artifacts are introduced.
- **OSV-Scanner:** Known open-source dependency vulnerability scanning.

Introduce tools progressively as their corresponding services, manifests,
workflows, and container images exist. Run appropriate checks locally and
in CI. Record exact commands/results and review findings; automated tools
complement but do not replace manual security review and application tests.

**No-regression requirement:** Every fixed bug should gain a regression
test. Existing functionality must remain intact as features are added.
Database migrations must preserve user data. Never weaken tests simply
to get a green build without an explicit, justified decision.

## 19. MVP scope

### Included in core MVP

-   Individual private workspace.
-   Email/password, Google, and GitHub authentication.
-   Master career profile.
-   Manual profile entry and resume import.
-   Structured extraction and user verification.
-   Natural-language updates with structured batch approval.
-   Clarification-first handling of ambiguous updates.
-   Evidence/provenance tracking.
-   One master profile with configurable career tracks.
-   Career track priorities and default templates.
-   JD import by text, URL, PDF, and DOCX.
-   Exact-keyword-prioritized, conservative tailoring.
-   Missing-skill detection and verification.
-   5--8 curated templates supplied by product owner.
-   PDF generation, validation, preview, and explicit finalization.
-   Immutable resume versions and Git-inspired history.
-   Automatic virtual company/role organization.
-   Background task processing and WebSocket progress.
-   Dark, light, and system themes.
-   Strong privacy, backups, and user-controlled retention.

### Broader roadmap / staged capabilities

-   Chrome extension.
-   Mobile share integration.
-   Advanced agent workspace and tool orchestration.
-   Advanced LaTeX source editing and custom templates.
-   Deeper Git-inspired branching/merging/conflict workflows.
-   Additional AI providers.
-   More extensive end-to-end, security, and load testing.

### Explicitly out of initial scope

-   Job application tracking and interview CRM.
-   Dedicated user-facing JD match report.
-   Automatic job discovery.
-   Team/shared workspaces and collaboration.
-   Enterprise SSO/SAML.
-   DOCX export.
-   User-facing LaTeX source export.
-   Public template marketplace/plugin ecosystem.
-   Kubernetes from day one.

## 20. MVP delivery strategy

Build feature-by-feature vertical slices rather than implementing all
backend infrastructure first or building a mock-only frontend.

Suggested sequence: 1. Project foundation, Docker Compose, CI, auth. 2.
Master profile schema, manual editing, profile versions. 3. Resume
import, extraction, verification, evidence. 4. Career tracks. 5. JD
text/file/URL import and canonical representation. 6. Tailoring engine,
exact keyword priority, missing-skill workflow, batch approval. 7.
Template contract, PDF rendering, validation, preview, finalization. 8.
Immutable resume versions, diffs, rollback, company/role organization.
9. Chrome extension and mobile sharing. 10. Advanced agent capabilities
and custom template tooling.

Reorder where dependencies require, but keep each vertical slice usable
and tested.

## 21. Open implementation decisions

The following should be decided with technical evidence during
implementation rather than guessed in advance: - Exact versions and
hosting providers. - Final queue/worker topology. - OAuth provider
configuration and session strategy. - Detailed relational schema and
migration strategy. - Template contract based on the actual templates
supplied by the product owner. - LaTeX compiler and sandbox
implementation. - PDF visual validation limits and tools. - WebSocket
authentication, reconnect, and event schema. - Canonical company/role
resolution strategy. - Exact backup RPO/RTO and retention periods. -
Which job sites and extraction methods are permitted and technically
supported.

Record significant decisions in the relevant documentation. Keep the
architecture modular, but do not build speculative systems before a
concrete use case exists.
