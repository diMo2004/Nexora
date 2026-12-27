# Graph Report - Nexora  (2026-12-27)

## Corpus Check
- 93 files · ~82,080 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 10, .mdc 1, .example 1)

## Summary
- 778 nodes · 843 edges · 87 communities (69 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eb923348`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- web/package.json
- api/package.json
- AGENTS.md --- Nexora Engineering Instructions
- Nexora — Product & Technical Bible
- What You Must Do When Invoked
- What You Must Do When Invoked
- What You Must Do When Invoked
- What You Must Do When Invoked
- scripts
- Nexora — Master Development Checklist
- compilerOptions
- DESIGN.md --- Nexora Product & System Design
- compilerOptions
- devDependencies
- Nexora — Implementation Tracker
- graphify reference: extra exports and benchmark
- graphify reference: extra exports and benchmark
- 14. Application screens and navigation
- graphify reference: extra exports and benchmark
- graphify reference: extra exports and benchmark
- graphify.js
- test_resume.py
- graphify reference: query, path, explain
- graphify reference: query, path, explain
- 12. Templates and document generation
- graphify reference: query, path, explain
- graphify reference: query, path, explain
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: commit hook and native CLAUDE.md integration
- 10. Resume tailoring engine
- 15. System architecture
- 5. Visual and interaction design
- 7. Master career profile
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: commit hook and native CLAUDE.md integration
- graphify reference: add a URL and watch a folder
- graphify reference: incremental update and cluster-only
- graphify reference: add a URL and watch a folder
- graphify reference: incremental update and cluster-only
- 11. Resume editor and review
- 19. MVP scope
- 6. Agent workspace
- 9. Job description management
- graphify reference: add a URL and watch a folder
- graphify reference: incremental update and cluster-only
- graphify reference: add a URL and watch a folder
- graphify reference: incremental update and cluster-only
- Nexora
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- 13. Version control and virtual file organization
- 4. Information architecture
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- graphify reference: GitHub clone and cross-repo merge
- graphify reference: transcribe video and audio
- .prettierrc.json
- web/tsconfig.json
- rules/graphify.md
- .agents/skills/graphify/references/extraction-spec.md
- workflows/graphify.md
- .codex/skills/graphify/references/extraction-spec.md
- GEMINI.md
- .gemini/skills/graphify/references/extraction-spec.md
- .opencode/skills/graphify/references/extraction-spec.md
- app.ts
- index.ts
- devDependencies
- dependencies
- oauth.ts
- types.d.ts
- scripts
- App.tsx
- ProfileWorkspace.tsx
- profile/routes.ts
- web/eslint.config.js
- auth.test.ts
- dependencies
- vitest
- Database and local development
- Development and security checks
- Initial API contracts
- scripts
- react

## God Nodes (most connected - your core abstractions)
1. `DESIGN.md --- Nexora Product & System Design` - 22 edges
2. `AGENTS.md --- Nexora Engineering Instructions` - 21 edges
3. `Nexora — Product & Technical Bible` - 17 edges
4. `compilerOptions` - 16 edges
5. `Nexora — Master Development Checklist` - 16 edges
6. `extract_resume()` - 12 edges
7. `What You Must Do When Invoked` - 12 edges
8. `What You Must Do When Invoked` - 12 edges
9. `What You Must Do When Invoked` - 12 edges
10. `What You Must Do When Invoked` - 12 edges

## Surprising Connections (you probably didn't know these)
- `resume_extract()` --uses--> `ResumeExtractionError`  [INFERRED]
  services/ai/app/main.py → services/ai/app/resume.py
- `test_rejects_extension_that_does_not_match_file_content()` --uses--> `ResumeExtractionError`  [INFERRED]
  services/ai/tests/test_resume.py → services/ai/app/resume.py
- `test_extracts_docx_text()` --calls--> `extract_resume()`  [EXTRACTED]
  services/ai/tests/test_resume.py → services/ai/app/resume.py
- `test_extracts_pdf_text()` --calls--> `extract_resume()`  [EXTRACTED]
  services/ai/tests/test_resume.py → services/ai/app/resume.py
- `test_extracts_text_resume_into_unverified_profile_sections()` --calls--> `extract_resume()`  [EXTRACTED]
  services/ai/tests/test_resume.py → services/ai/app/resume.py

## Import Cycles
- None detected.

## Communities (87 total, 18 thin omitted)

### Community 0 - "web/package.json"
Cohesion: 0.11
Nodes (16): jsdom, tailwindcss, @tailwindcss/vite, @testing-library/jest-dom, @types/react, @types/react-dom, vite, @vitejs/plugin-react (+8 more)

### Community 1 - "api/package.json"
Cohesion: 0.09
Nodes (22): connect-pg-simple, cors, helmet, tsx, @types/bcryptjs, @types/cors, @types/express, @types/express-session (+14 more)

### Community 2 - "AGENTS.md --- Nexora Engineering Instructions"
Cohesion: 0.07
Nodes (29): 10. AI provider abstraction, 11. Background jobs and real-time updates, 12. Authentication, privacy, and authorization, 13. Testing and no-regression policy, 14. Documentation, 15. Development workflow, 16. Coding practices, 17. Scope discipline (+21 more)

### Community 3 - "Nexora — Product & Technical Bible"
Cohesion: 0.07
Nodes (26): 10. MVP scope, 11. Import and security rules, 12. Background processing and real-time behavior, 13. Security and privacy baseline, 14. Testing and completion standard, 15. Open decisions — do not hallucinate answers, 16. AI coding-agent operating instructions, 1. Source-of-truth hierarchy (+18 more)

### Community 4 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (25): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Graphify Cloud (hosted), Honesty Rules, Interpreter guard for subcommands (+17 more)

### Community 5 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (25): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Graphify Cloud (hosted), Honesty Rules, Interpreter guard for subcommands (+17 more)

### Community 6 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (25): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Graphify Cloud (hosted), Honesty Rules, Interpreter guard for subcommands (+17 more)

### Community 7 - "What You Must Do When Invoked"
Cohesion: 0.08
Nodes (25): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Graphify Cloud (hosted), Honesty Rules, Interpreter guard for subcommands (+17 more)

### Community 8 - "scripts"
Cohesion: 0.07
Nodes (24): devDependencies, @playwright/test, prettier, typescript, engines, node, typescript, name (+16 more)

### Community 9 - "Nexora — Master Development Checklist"
Cohesion: 0.12
Nodes (16): Broader roadmap (after core MVP or as separately approved work), Definition of Done for every feature, Explicit MVP exclusions — do not add without a scope decision, Nexora — Master Development Checklist, Phase 0 — Repository and project-context audit, Phase 10 — Deployment and MVP release, Phase 1 — Foundation, authentication, and local development, Phase 2 — Master career profile and provenance (+8 more)

### Community 10 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+9 more)

### Community 11 - "DESIGN.md --- Nexora Product & System Design"
Cohesion: 0.14
Nodes (13): 16. Conceptual data model, 17. Security, privacy, and data ownership, 18. Quality and reliability, 1. Product overview, 20. MVP delivery strategy, 21. Open implementation decisions, 2. Product principles, 3. Target users and workspace model (+5 more)

### Community 12 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, outDir, rootDir, skipLibCheck (+3 more)

### Community 13 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, jsdom, @testing-library/jest-dom (+6 more)

### Community 14 - "Nexora — Implementation Tracker"
Cohesion: 0.20
Nodes (9): Current known documentation state, Deferred / out-of-MVP tracker, Developer tooling setup status, Feature execution record template, [ID] Feature name, MVP workstream tracker, Nexora — Implementation Tracker, Status definitions (+1 more)

### Community 15 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 16 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 17 - "14. Application screens and navigation"
Cohesion: 0.22
Nodes (9): 14. Application screens and navigation, Agent, Career Profile, Career Tracks, Home / Workspace, Jobs, Resumes, Settings (+1 more)

### Community 18 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 19 - "graphify reference: extra exports and benchmark"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 20 - "graphify.js"
Cohesion: 0.32
Nodes (7): hasGraph(), location, IMPORTANT: keep the reminder string free of backticks and $(...) constructs., server(), setup(), ref_fs, ref_path

### Community 21 - "test_resume.py"
Cohesion: 0.09
Nodes (29): fastapi, fastapi_responses, fastapi_testclient, fitz, get, io, JSONResponse, pathlib (+21 more)

### Community 22 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 23 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 24 - "12. Templates and document generation"
Cohesion: 0.33
Nodes (6): 12. Templates and document generation, Customization, Output format, Page-limit handling, Preview-first generation, Template library

### Community 25 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 26 - "graphify reference: query, path, explain"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 27 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.40
Nodes (4): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration, Source-read freshness

### Community 28 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.40
Nodes (4): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration, Source-read freshness

### Community 29 - "10. Resume tailoring engine"
Cohesion: 0.40
Nodes (5): 10. Resume tailoring engine, Conservative rewriting, Content selection, Missing-skill workflow, Tailoring hierarchy

### Community 30 - "15. System architecture"
Cohesion: 0.40
Nodes (5): 15. System architecture, Background processing, Deployment, Logical components, Proposed initial stack

### Community 31 - "5. Visual and interaction design"
Cohesion: 0.40
Nodes (5): 5. Visual and interaction design, Design philosophy, Navigation patterns, Themes, Visual identity

### Community 32 - "7. Master career profile"
Cohesion: 0.40
Nodes (5): 7. Master career profile, Natural-language updates, Profile creation, Provenance and verification, Suggested profile domains

### Community 33 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.40
Nodes (4): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration, Source-read freshness

### Community 34 - "graphify reference: commit hook and native CLAUDE.md integration"
Cohesion: 0.40
Nodes (4): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration, Source-read freshness

### Community 35 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 36 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 37 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 38 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 39 - "11. Resume editor and review"
Cohesion: 0.50
Nodes (4): 11. Resume editor and review, Advanced mode, Batch approval UI, Standard mode

### Community 40 - "19. MVP scope"
Cohesion: 0.50
Nodes (4): 19. MVP scope, Broader roadmap / staged capabilities, Explicitly out of initial scope, Included in core MVP

### Community 41 - "6. Agent workspace"
Cohesion: 0.50
Nodes (4): 6. Agent workspace, Autonomy and approval, Persistent agent preferences, Workspace regions

### Community 42 - "9. Job description management"
Cohesion: 0.50
Nodes (4): 9. Job description management, Canonical job representation, Import channels, Import safeguards

### Community 43 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 44 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 45 - "graphify reference: add a URL and watch a folder"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 46 - "graphify reference: incremental update and cluster-only"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 47 - "Nexora"
Cohesion: 0.50
Nodes (3): Current limits, Local development, Nexora

### Community 52 - "13. Version control and virtual file organization"
Cohesion: 0.67
Nodes (3): 13. Version control and virtual file organization, Git-inspired model, Virtual company/role directories

### Community 53 - "4. Information architecture"
Cohesion: 0.67
Nodes (3): 4. Information architecture, Dashboard, Primary navigation

### Community 68 - "app.ts"
Cohesion: 0.20
Nodes (13): express, express-rate-limit, nodemailer, createApp(), log(), PgSession, requireSameOrigin(), requireUser() (+5 more)

### Community 69 - "index.ts"
Cohesion: 0.17
Nodes (11): bcryptjs, dotenv, ref_node_fs, ref_node_path, ref_node_url, zod, migrationDirectory, pool (+3 more)

### Community 70 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, eslint, globals, tsx, @types/bcryptjs, @types/cors, @types/express, @types/express-session (+8 more)

### Community 71 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bcryptjs, connect-pg-simple, cors, dotenv, express, express-rate-limit, express-session (+7 more)

### Community 72 - "oauth.ts"
Cohesion: 0.21
Nodes (11): passport-github2, passport-google-oauth20, configuredProviders, configureOAuth(), Identity, oauthEnabled(), Provider, ProviderEmail (+3 more)

### Community 73 - "types.d.ts"
Cohesion: 0.18
Nodes (9): express-session, passport, pg, Express, express-session, SessionData, User, connect-pg-simple (+1 more)

### Community 74 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, migrate, postbuild, start, test (+1 more)

### Community 75 - "App.tsx"
Cohesion: 0.22
Nodes (4): Account, App(), PrivacyChoices, ProviderState

### Community 76 - "ProfileWorkspace.tsx"
Cohesion: 0.16
Nodes (21): Field, fields, fromRecord(), ProfileRecord, ProfileWorkspace(), clearForm(), importResume(), proposeDelete() (+13 more)

### Community 77 - "profile/routes.ts"
Cohesion: 0.16
Nodes (14): ref_node_crypto, applyApprovedItems(), createProposal(), dataSchemas, ProfileData, profileRouter, proposalItemSchema, Section (+6 more)

### Community 78 - "web/eslint.config.js"
Cohesion: 0.38
Nodes (5): @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, ref_globals, ref_typescript_eslint

### Community 79 - "auth.test.ts"
Cohesion: 0.40
Nodes (4): ref_node_assert, ref_node_net, ref_node_test, server

### Community 80 - "dependencies"
Cohesion: 0.29
Nodes (7): dependencies, react, react-dom, tailwindcss, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 81 - "vitest"
Cohesion: 0.40
Nodes (4): ref_app_js, ref_profileworkspace_js, @testing-library/react, vitest

### Community 82 - "Database and local development"
Cohesion: 0.40
Nodes (4): Database and local development, Local configuration, Migrations, Runtime and logging

### Community 83 - "Development and security checks"
Cohesion: 0.20
Nodes (9): CI and security scans, Development and security checks, Local Node commands, Python commands, Run the complete GitHub Actions workflow, Update the AI service virtual environment, User-side Phase 1 completion steps, Verify Google/GitHub OAuth and password recovery (+1 more)

### Community 84 - "Initial API contracts"
Cohesion: 0.40
Nodes (4): Authentication, Initial API contracts, Master career profile, Service boundaries

### Community 85 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, test, typecheck

### Community 86 - "react"
Cohesion: 0.50
Nodes (3): react, react-dom, services_web_src_style

## Knowledge Gaps
- **491 isolated node(s):** `location`, `singleQuote`, `semi`, `name`, `private` (+486 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 571 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `request()` connect `ProfileWorkspace.tsx` to `app.ts`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Why does `react` connect `react` to `web/package.json`, `App.tsx`, `ProfileWorkspace.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `devDependencies` to `api/package.json`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **What connects `location`, `singleQuote`, `semi` to the rest of the system?**
  _491 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11052631578947368 - nodes in this community are weakly interconnected._
- **Should `api/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `AGENTS.md --- Nexora Engineering Instructions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._