import './env.js';
import { randomBytes } from 'node:crypto';
import connectPgSimple from 'connect-pg-simple';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { authRouter } from './auth/routes.js';
import { requireUser, requireSameOrigin } from './auth/middleware.js';
import { configureOAuth, passport } from './auth/oauth.js';
import { pool } from './db/pool.js';
import { meRouter } from './me/routes.js';
import { profileRouter } from './profile/routes.js';

configureOAuth();
const PgSession = connectPgSimple(session);
const log = (
  level: 'info' | 'error',
  fields: Record<string, unknown>,
  message: string,
) =>
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      service: 'api',
      ...fields,
      message,
    }),
  );

export function createApp() {
  const app = express();
  const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
  const production = process.env.NODE_ENV === 'production';
  const sessionSecret =
    process.env.SESSION_SECRET ||
    (production ? '' : randomBytes(32).toString('base64url'));
  if (sessionSecret.length < 32)
    throw new Error(
      'SESSION_SECRET must contain at least 32 characters in production',
    );

  app.disable('x-powered-by');
  if (production) app.set('trust proxy', 1);
  app.use((request, response, next) => {
    const startedAt = Date.now();
    response.on('finish', () =>
      log(
        'info',
        {
          method: request.method,
          path: request.path,
          statusCode: response.statusCode,
          durationMs: Date.now() - startedAt,
        },
        'request completed',
      ),
    );
    next();
  });
  app.use(helmet());
  app.use(cors({ origin: webOrigin, credentials: true }));
  app.use(express.json({ limit: '32kb' }));
  app.use(
    session({
      name: 'nexora.sid',
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      store: new PgSession({
        pool,
        tableName: 'session',
        createTableIfMissing: false,
        pruneSessionInterval: 60,
      }),
      cookie: {
        httpOnly: true,
        secure: production,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 7,
        path: '/',
      },
    }),
  );
  app.use(passport.initialize());
  app.use(passport.session());

  app.get('/health', (_request, response) =>
    response.json({ status: 'ok', service: 'api' }),
  );
  app.use('/auth', authRouter);
  app.use(
    '/me/profile',
    requireUser,
    requireSameOrigin(webOrigin),
    profileRouter,
  );
  app.use('/me', requireUser, requireSameOrigin(webOrigin), meRouter);
  app.use(
    (
      error: unknown,
      request: express.Request,
      response: express.Response,
      next: express.NextFunction,
    ) => {
      void next;
      log(
        'error',
        { errorName: error instanceof Error ? error.name : 'UnknownError' },
        'request failed',
      );
      response.status(500).json({ error: 'internal_error' });
    },
  );
  return app;
}
