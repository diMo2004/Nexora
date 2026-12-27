# Development and security checks

## Local Node commands

Use Node.js 22 or newer. From the repository root:

```powershell
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm audit
```

The Vitest include pattern is scoped to unit tests under `services/web/src`;
Playwright owns browser tests under `services/web/e2e`. The Playwright config
starts a dedicated Vite process on port 4173 to avoid colliding with the
normal development server.

## Python commands

Use Python 3.12 for parity with CI. From `services/ai`:

```powershell
python -m pip install -r requirements.txt
python -m ruff check .
python -m ruff format --check .
python -m pytest
```

`services/ai/pyproject.toml` puts the service root on `pythonpath`, so both
`pytest` and `python -m pytest` can import the `app` package. CI uses
`python -m pytest`.

## CI and security scans

GitHub Actions runs type checks, lint, formatting, unit tests, build, Chromium
smoke tests, pytest, Ruff, Semgrep, Gitleaks, Trivy, and OSV-Scanner. CI
scanner findings fail the job; do not suppress a finding without a reviewed
reason and a scoped suppression. Gitleaks scans full Git history. Trivy scans
filesystem manifests, configuration, and secrets/dependencies. OSV-Scanner
scans repository dependency manifests/lockfiles.

Initial pins: Vitest 5.1.2; Playwright 1.66.1; ESLint 10.17.0; Ruff 0.11.5;
Semgrep 1.190.0; Gitleaks Action v3; Trivy Action v0.36.0; OSV-Scanner
Action v2.8.0 at the full SHA recorded in `.github/workflows/ci.yml`.

These commands and workflow steps are configured. npm install/CI image
dependency installation reported zero vulnerabilities after the targeted
dependency upgrades. The separate `npm audit` endpoint was unavailable on a
later run due to registry DNS failure. Python 3.12.16 Docker pytest 9.0.3
and Ruff passed. Local Vitest/API tests, Playwright browser smoke, and API
build passed; the web bundle was generated, although its Windows npm process
did not exit cleanly.

Local security evidence on 2026-12-27, using a read-only sanitized source
copy that excluded `.env`, Git history, and local agent directories:

- Semgrep 1.190.0, `p/security-audit --error`: 108 rules, 71 files, 0 findings.
- Gitleaks 8.30.1, redacted filesystem scan: no leaks. The GitHub Action is
  configured to scan full Git history; that history scan still needs a
  GitHub-hosted run.
- Trivy 0.77.0, vulnerability/misconfiguration/secret scan at HIGH and
  CRITICAL: 0 findings after upgrading Python dependencies and setting all
  three images to non-root users.
- OSV-Scanner 2.8.0: no dependency issues after the Python dependency update.

GitHub CLI is not authenticated in this workstation. `actionlint` accepted
the workflow, but GitHub-hosted job results remain pending.
The composite `npm run build` command exited with code 0, including the Vite
frontend production bundle and the API TypeScript build.

## User-side Phase 1 completion steps

### Run the complete GitHub Actions workflow

1. Review the changed files and make a commit on your working branch.
2. Push the branch and open or update a pull request to a branch covered by
   `.github/workflows/ci.yml`.
3. In GitHub, open **Actions → CI → the run for your branch**.
4. Wait for `frontend-and-api`, `browser-smoke`, `ai-service`, and `security`
   to finish. Open a failed job, copy its first actionable error, and fix it
   before treating the related checklist items as complete.
5. Only mark security tooling complete after Semgrep, Gitleaks, Trivy, and
   OSV-Scanner each finish successfully. Review findings; do not suppress them
   just to get a green run.
6. If this repository belongs to a GitHub organization, add its Gitleaks
   organization license as the encrypted Actions secret `GITLEAKS_LICENSE`.
   Personal-account repositories do not require that license.

GitHub CLI is not authenticated in this workstation. Local scans used a
sanitized copy because a direct Semgrep container mount of the full workspace
was blocked by automatic review to protect the ignored `.env`. The
GitHub-hosted workflow scans the repository checkout, which does not include
that ignored local file.

### Update the AI service virtual environment

The dependencies are pinned in `services/ai/requirements.txt`. After those
pins change, update the local virtual environment from a normal PowerShell
network session:

```powershell
Set-Location D:\Nexora\services\ai
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\pytest.exe
.\.venv\Scripts\ruff.exe check .
.\.venv\Scripts\ruff.exe format --check .
```

The sandboxed Windows shell could not resolve the package index during the
latest local virtualenv update. The Python 3.12 Docker image was rebuilt from
the new pins and all Python checks passed there.

### Verify Google/GitHub OAuth and password recovery

1. Create OAuth application credentials with the local callback URLs below.
2. Edit the ignored repository-root `.env` and set the matching provider
   `*_CLIENT_ID` and `*_CLIENT_SECRET` pairs. Never paste these values into
   chat or commit `.env`.
3. Configure an SMTP host and sender using `SMTP_HOST`, `SMTP_PORT`,
   `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `EMAIL_FROM`.
4. Restart the API with `docker compose up --build -d api`.
5. Open the app at `http://localhost:5180`, create/sign in to a test account,
   and exercise each enabled provider. For linking, sign in first and use the
   provider-link control; verify it returns to the same account.
6. Request password recovery for a test account, open the emailed link, set a
   new password, then sign in with the new password. Confirm the old session
   no longer works.

Google callback: `http://localhost:3100/auth/google/callback`.
GitHub callback: `http://localhost:3100/auth/github/callback`.

User verification on 2026-12-27 confirmed Google OAuth and emailed password
recovery working in the local Compose environment. GitHub account linking was
also confirmed in the browser. Production TLS and the GitHub-hosted CI run
remain separate pending checks.

### Verify production TLS

1. Deploy behind a valid HTTPS endpoint and set `NODE_ENV=production`.
2. Provide a random `SESSION_SECRET` with at least 32 characters through the
   deployment secret manager; do not use the local `.env` value.
3. Confirm the HTTPS proxy forwards requests correctly and the session cookie
   has `Secure`, `HttpOnly`, and `SameSite=Lax` attributes.
4. Sign in over HTTPS and verify authenticated routes work. Do not mark the
   deployment TLS checklist item complete based only on local HTTP.
