import passport from 'passport';
import type { Request } from 'express';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { pool } from '../db/pool.js';

type Provider = 'google' | 'github';
type Identity = {
  provider: Provider;
  subject: string;
  email: string;
  emailVerified: boolean;
};
type ProviderEmail = {
  value: string;
  verified?: boolean;
  primary?: boolean;
};
const configuredProviders = new Set<Provider>();

export function selectVerifiedProviderEmail(
  provider: Provider,
  emails: ProviderEmail[] = [],
) {
  if (provider === 'github') {
    return (
      emails.find((entry) => entry.primary && entry.verified) ??
      emails.find((entry) => entry.verified)
    );
  }
  return emails[0]?.verified ? emails[0] : undefined;
}

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id: string, done) => {
  try {
    const result = await pool.query(
      'SELECT id, email FROM users WHERE id = $1',
      [id],
    );
    done(null, result.rows[0] ?? false);
  } catch (error) {
    done(error);
  }
});

async function resolveIdentity(identity: Identity, linkUserId?: string) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      'SELECT user_id FROM oauth_accounts WHERE provider = $1 AND provider_subject = $2',
      [identity.provider, identity.subject],
    );
    if (existing.rows[0]) {
      if (linkUserId && existing.rows[0].user_id !== linkUserId) {
        throw new Error('provider_already_linked');
      }
      const result = await client.query(
        'SELECT id, email FROM users WHERE id = $1',
        [existing.rows[0].user_id],
      );
      await client.query('COMMIT');
      return result.rows[0] as Express.User;
    }

    let userId = linkUserId;
    if (!userId) {
      if (!identity.emailVerified || !identity.email)
        throw new Error('verified_email_required');
      const matchingEmail = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [identity.email],
      );
      if (matchingEmail.rows[0]) throw new Error('sign_in_and_link_provider');
      const created = await client.query(
        'INSERT INTO users (email, email_verified_at) VALUES ($1, now()) RETURNING id, email',
        [identity.email],
      );
      userId = created.rows[0].id;
      await client.query(
        'INSERT INTO privacy_preferences (user_id) VALUES ($1)',
        [userId],
      );
      await client.query('INSERT INTO workspaces (owner_user_id) VALUES ($1)', [
        userId,
      ]);
    }
    await client.query(
      'INSERT INTO oauth_accounts (user_id, provider, provider_subject) VALUES ($1, $2, $3)',
      [userId, identity.provider, identity.subject],
    );
    const user = await client.query(
      'SELECT id, email FROM users WHERE id = $1',
      [userId],
    );
    await client.query('COMMIT');
    return user.rows[0] as Express.User;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

function verifier(provider: Provider) {
  return async (
    request: Request,
    _accessToken: string,
    _refreshToken: string,
    profile: {
      id: string;
      emails?: ProviderEmail[];
    },
    done: (error: Error | null, user?: Express.User | false) => void,
  ) => {
    try {
      const email = selectVerifiedProviderEmail(provider, profile.emails);
      const user = await resolveIdentity(
        {
          provider,
          subject: profile.id,
          email: email?.value.trim().toLowerCase() ?? '',
          emailVerified: Boolean(email?.verified),
        },
        request.session.oauthLinkUserId,
      );
      done(null, user);
    } catch (error) {
      done(error as Error);
    }
  };
}

export function configureOAuth() {
  const callbackBase = process.env.OAUTH_CALLBACK_BASE_URL;
  if (
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    callbackBase
  ) {
    configuredProviders.add('google');
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: `${callbackBase}/auth/google/callback`,
          passReqToCallback: true,
          // Passport's runtime accepts `true` to enable its session-backed random state store;
          // the published type currently incorrectly narrows this option to string.
          state: true as unknown as string,
        },
        verifier('google'),
      ),
    );
  }
  if (
    process.env.GITHUB_CLIENT_ID &&
    process.env.GITHUB_CLIENT_SECRET &&
    callbackBase
  ) {
    configuredProviders.add('github');
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: `${callbackBase}/auth/github/callback`,
          scope: ['user:email'],
          allRawEmails: true,
          passReqToCallback: true,
          state: true as unknown as string,
        },
        verifier('github'),
      ),
    );
  }
}

export function oauthEnabled(provider: Provider) {
  return configuredProviders.has(provider);
}

export { passport, resolveIdentity };
