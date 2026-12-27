import './env.js';
import { z } from 'zod';
import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { pool } from './db/pool.js';

const runtimeSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    DATABASE_URL: z.string().url(),
    AI_SERVICE_URL: z.string().url().default('http://ai:8000'),
    WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
    SESSION_SECRET: z.string().min(32).optional(),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    GITHUB_CLIENT_ID: z.string().optional(),
    GITHUB_CLIENT_SECRET: z.string().optional(),
    OAUTH_CALLBACK_BASE_URL: z.string().url().optional(),
    SMTP_HOST: z.string().optional(),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    EMAIL_FROM: z.string().email().optional(),
  })
  .superRefine((value, context) => {
    for (const [id, secret, label] of [
      [value.GOOGLE_CLIENT_ID, value.GOOGLE_CLIENT_SECRET, 'Google OAuth'],
      [value.GITHUB_CLIENT_ID, value.GITHUB_CLIENT_SECRET, 'GitHub OAuth'],
    ] as const) {
      if (Boolean(id) !== Boolean(secret)) {
        context.addIssue({
          code: 'custom',
          path: ['OAuth'],
          message: `${label} client ID and secret must be configured together`,
        });
      }
    }
    if (
      (value.GOOGLE_CLIENT_ID || value.GITHUB_CLIENT_ID) &&
      !value.OAUTH_CALLBACK_BASE_URL
    ) {
      context.addIssue({
        code: 'custom',
        path: ['OAUTH_CALLBACK_BASE_URL'],
        message: 'OAuth callback base URL is required with OAuth credentials',
      });
    }
    if (Boolean(value.SMTP_HOST) !== Boolean(value.EMAIL_FROM)) {
      context.addIssue({
        code: 'custom',
        path: ['SMTP_HOST'],
        message: 'SMTP host and sender address must be configured together',
      });
    }
    if (Boolean(value.SMTP_USER) !== Boolean(value.SMTP_PASSWORD)) {
      context.addIssue({
        code: 'custom',
        path: ['SMTP_USER'],
        message: 'SMTP username and password must be configured together',
      });
    }
  });

const port = Number(process.env.PORT ?? 3000);
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const parsed = runtimeSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'invalid_runtime_configuration',
        fields: parsed.error.issues.map((issue) => issue.path.join('.')),
      }),
    );
    process.exit(1);
  }
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.SESSION_SECRET) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'session_secret_required_in_production',
      }),
    );
    process.exit(1);
  }
  const googleConfigured = Boolean(
    parsed.data.GOOGLE_CLIENT_ID && parsed.data.GOOGLE_CLIENT_SECRET,
  );
  const githubConfigured = Boolean(
    parsed.data.GITHUB_CLIENT_ID && parsed.data.GITHUB_CLIENT_SECRET,
  );
  if (
    (googleConfigured || githubConfigured) &&
    !parsed.data.OAUTH_CALLBACK_BASE_URL
  ) {
    console.error(
      JSON.stringify({
        level: 'error',
        event: 'oauth_callback_base_url_required',
      }),
    );
    process.exit(1);
  }
  pool
    .query('SELECT 1')
    .then(() => {
      createApp().listen(port, '0.0.0.0', () =>
        console.log(
          JSON.stringify({ level: 'info', event: 'api_started', port }),
        ),
      );
    })
    .catch(() => {
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'database_unavailable_at_startup',
        }),
      );
      process.exit(1);
    });
}
