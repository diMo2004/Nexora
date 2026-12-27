import dotenv from 'dotenv';
import { resolve } from 'node:path';

// Workspace scripts run with services/api as the working directory; local .env stays at repo root.
dotenv.config({ path: resolve(process.cwd(), '../../.env') });

// Compose injects unset optional secrets as empty strings. Treat those as absent
// so blank OAuth, SMTP, and session values do not fail validation or startup.
for (const key of [
  'SESSION_SECRET',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
  'OAUTH_CALLBACK_BASE_URL',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASSWORD',
  'EMAIL_FROM',
  'SMTP_SECURE',
]) {
  if (process.env[key]?.trim() === '') delete process.env[key];
}
