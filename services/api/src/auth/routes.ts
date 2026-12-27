import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { requireSameOrigin, requireUser } from './middleware.js';
import { oauthEnabled, passport } from './oauth.js';

const credentials = z.object({
  email: z
    .string()
    .email()
    .max(254)
    .transform((email) => email.trim().toLowerCase()),
  password: z.string().min(12).max(72),
});
const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);

function publicUser(user: { id: string; email: string }) {
  return { id: user.id, email: user.email };
}

function emailTransport() {
  const host = process.env.SMTP_HOST;
  const from = process.env.EMAIL_FROM;
  if (!host || !from) return null;
  return {
    from,
    transport: nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASSWORD
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
          : undefined,
    }),
  };
}

export const authRouter = Router();
authRouter.use(requireSameOrigin(webOrigin));
authRouter.get('/providers', (_request, response) =>
  response.json({
    google: oauthEnabled('google'),
    github: oauthEnabled('github'),
  }),
);

authRouter.post('/register', authLimiter, async (request, response, next) => {
  const parsed = credentials.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({ error: 'invalid_credentials' });
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const client = await pool.connect();
    let user: { id: string; email: string };
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
        [parsed.data.email, passwordHash],
      );
      user = inserted.rows[0];
      await client.query(
        'INSERT INTO privacy_preferences (user_id) VALUES ($1)',
        [user.id],
      );
      await client.query('INSERT INTO workspaces (owner_user_id) VALUES ($1)', [
        user.id,
      ]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      if ((error as { code?: string }).code === '23505') {
        return response.status(409).json({ error: 'account_already_exists' });
      }
      throw error;
    } finally {
      client.release();
    }
    request.logIn(user, (error) => {
      if (error) return next(error);
      response.status(201).json({ user: publicUser(user) });
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', authLimiter, async (request, response, next) => {
  const parsed = credentials.safeParse(request.body);
  if (!parsed.success)
    return response.status(400).json({ error: 'invalid_credentials' });
  try {
    const result = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [parsed.data.email],
    );
    const user = result.rows[0];
    const matches = await bcrypt.compare(
      parsed.data.password,
      user?.password_hash ?? dummyPasswordHash,
    );
    if (!matches)
      return response.status(401).json({ error: 'invalid_email_or_password' });
    request.logIn(user, (error) => {
      if (error) return next(error);
      response.json({ user: publicUser(user) });
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', requireUser, (request, response, next) => {
  request.logout((error) => {
    if (error) return next(error);
    request.session.destroy((destroyError) => {
      if (destroyError) return next(destroyError);
      response.clearCookie('nexora.sid', { path: '/' });
      response.status(204).end();
    });
  });
});

authRouter.post(
  '/recovery/request',
  authLimiter,
  async (request, response, next) => {
    const parsed = z
      .object({
        email: z
          .string()
          .email()
          .max(254)
          .transform((value) => value.toLowerCase()),
      })
      .safeParse(request.body);
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_email' });
    const mail = emailTransport();
    if (!mail)
      return response
        .status(503)
        .json({ error: 'recovery_email_not_configured' });
    try {
      const userResult = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [parsed.data.email],
      );
      if (userResult.rows[0]) {
        const rawToken = randomBytes(32).toString('base64url');
        const tokenHash = createHash('sha256').update(rawToken).digest('hex');
        await pool.query(
          'DELETE FROM account_recovery_tokens WHERE user_id = $1 AND consumed_at IS NULL',
          [userResult.rows[0].id],
        );
        await pool.query(
          "INSERT INTO account_recovery_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, now() + interval '30 minutes')",
          [userResult.rows[0].id, tokenHash],
        );
        const resetUrl = new URL(
          '/reset-password',
          process.env.WEB_PUBLIC_URL ?? webOrigin,
        );
        resetUrl.searchParams.set('token', rawToken);
        await mail.transport.sendMail({
          from: mail.from,
          to: parsed.data.email,
          subject: 'Reset your Nexora password',
          text: `Use this link within 30 minutes to reset your password: ${resetUrl.toString()}`,
        });
      }
      response.status(202).json({
        message: 'If the account exists, recovery instructions will be sent.',
      });
    } catch (error) {
      next(error);
    }
  },
);

authRouter.post(
  '/recovery/complete',
  authLimiter,
  async (request, response, next) => {
    const parsed = z
      .object({
        token: z.string().min(32).max(128),
        password: z.string().min(12).max(72),
      })
      .safeParse(request.body);
    if (!parsed.success)
      return response.status(400).json({ error: 'invalid_recovery_request' });
    const tokenHash = createHash('sha256')
      .update(parsed.data.token)
      .digest('hex');
    try {
      const passwordHash = await bcrypt.hash(parsed.data.password, 12);
      const client = await pool.connect();
      let userId: string | undefined;
      try {
        await client.query('BEGIN');
        const token = await client.query(
          'SELECT user_id FROM account_recovery_tokens WHERE token_hash = $1 AND consumed_at IS NULL AND expires_at > now() FOR UPDATE',
          [tokenHash],
        );
        userId = token.rows[0]?.user_id;
        if (!userId) {
          await client.query('ROLLBACK');
          return response
            .status(400)
            .json({ error: 'invalid_or_expired_token' });
        }
        await client.query(
          'UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2',
          [passwordHash, userId],
        );
        await client.query(
          'UPDATE account_recovery_tokens SET consumed_at = now() WHERE token_hash = $1',
          [tokenHash],
        );
        await client.query(
          "DELETE FROM session WHERE sess::jsonb #>> '{passport,user}' = $1",
          [userId],
        );
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  },
);

for (const provider of ['google', 'github'] as const) {
  authRouter.get(`/${provider}`, authLimiter, (request, response, next) => {
    if (!oauthEnabled(provider))
      return response
        .status(503)
        .json({ error: 'oauth_provider_not_configured' });
    if (request.query.link === 'true') {
      if (!request.isAuthenticated() || !request.user)
        return response.status(401).json({ error: 'authentication_required' });
      request.session.oauthLinkUserId = request.user.id;
    } else {
      delete request.session.oauthLinkUserId;
    }
    passport.authenticate(provider, {
      scope: provider === 'google' ? ['profile', 'email'] : ['user:email'],
    })(request, response, next);
  });

  authRouter.get(`/${provider}/callback`, (request, response, next) => {
    if (!oauthEnabled(provider))
      return response.redirect(`${webOrigin}/?auth=unavailable`);
    const linkUserId = request.session.oauthLinkUserId;
    passport.authenticate(
      provider,
      (error: Error | null, user: Express.User | false) => {
        delete request.session.oauthLinkUserId;
        if (error || !user)
          return response.redirect(`${webOrigin}/?auth=failed`);
        if (linkUserId && user.id !== linkUserId)
          return response.redirect(`${webOrigin}/settings?auth=link_failed`);
        request.logIn(user, (loginError) => {
          if (loginError) return next(loginError);
          response.redirect(
            linkUserId ? `${webOrigin}/settings?linked=${provider}` : webOrigin,
          );
        });
      },
    )(request, response, next);
  });
}
