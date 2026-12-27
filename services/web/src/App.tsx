import { useEffect, useState } from 'react';
import { ProfileWorkspace } from './ProfileWorkspace.js';

type Account = { id: string; email: string };
type ProviderState = { google: boolean; github: boolean };
type PrivacyChoices = {
  externalAiProcessingConsent: boolean;
  modelTrainingConsent: boolean;
};
const apiUrl = import.meta.env.VITE_API_URL ?? '';

export function App() {
  const [user, setUser] = useState<Account | null>(null);
  const [linkedProviders, setLinkedProviders] = useState<string[]>([]);
  const [hasPassword, setHasPassword] = useState(false);
  const [privacy, setPrivacy] = useState<PrivacyChoices>({
    externalAiProcessingConsent: false,
    modelTrainingConsent: false,
  });
  const [providers, setProviders] = useState<ProviderState>({
    google: false,
    github: false,
  });
  const [mode, setMode] = useState<'login' | 'register' | 'recover' | 'reset'>(
    new URLSearchParams(window.location.search).has('token')
      ? 'reset'
      : 'login',
  );
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${apiUrl}/auth/providers`)
      .then((response) =>
        response.ok ? response.json() : { google: false, github: false },
      )
      .then(setProviders)
      .catch(() => undefined);
    fetch(`${apiUrl}/me`, { credentials: 'include' })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((body) => {
        setUser(body?.user ?? null);
        setLinkedProviders(body?.linkedProviders ?? []);
        setHasPassword(Boolean(body?.hasPassword));
        if (body?.privacy) setPrivacy(body.privacy);
      })
      .catch(() => setMessage('The API is currently unavailable.'));
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const data = new FormData(event.currentTarget);
    const endpoint =
      mode === 'recover'
        ? '/auth/recovery/request'
        : mode === 'reset'
          ? '/auth/recovery/complete'
          : `/auth/${mode}`;
    const body = Object.fromEntries(data.entries());
    if (mode === 'reset')
      body.token =
        new URLSearchParams(window.location.search).get('token') ?? '';
    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(
          result.error === 'account_already_exists'
            ? 'An account already exists for this email. Try signing in.'
            : result.error === 'recovery_email_not_configured'
              ? 'Password recovery email is not configured yet.'
              : result.error === 'invalid_email_or_password'
                ? 'Email or password is incorrect.'
                : 'Please check your details and try again.',
        );
      } else if (mode === 'recover') {
        setMessage(
          result.message ??
            'If the account exists, recovery instructions will be sent.',
        );
      } else if (mode === 'reset') {
        setMessage('Password updated. Sign in with your new password.');
        setMode('login');
      } else {
        setUser(result.user);
        setHasPassword(true);
        const current = await fetch(`${apiUrl}/me`, { credentials: 'include' });
        if (current.ok) {
          const details = await current.json();
          setPrivacy(details.privacy);
          setLinkedProviders(details.linkedProviders ?? []);
        }
      }
    } catch {
      setMessage('The API is currently unavailable.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch(`${apiUrl}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    setUser(null);
    setMode('login');
  }

  async function savePrivacy() {
    const response = await fetch(`${apiUrl}/me/privacy`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(privacy),
    });
    setMessage(
      response.ok
        ? 'Privacy choices saved.'
        : 'Could not save privacy choices.',
    );
  }

  async function deleteAccount() {
    if (
      !window.confirm(
        'Permanently delete your Nexora account and account data?',
      )
    )
      return;
    const password = hasPassword
      ? window.prompt('Enter your current password to confirm deletion.')
      : null;
    if (hasPassword && !password) return;
    const response = await fetch(`${apiUrl}/me`, {
      method: 'DELETE',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (response.ok) {
      setUser(null);
      setMode('login');
    } else {
      setMessage(
        'Account deletion could not be completed. Check your password and try again.',
      );
    }
  }

  return (
    <main>
      <div className="brand">
        <span className="mark">N</span>
        <span>NEXORA</span>
      </div>
      <section>
        <p className="eyebrow">YOUR CAREER WORKSPACE</p>
        <h1>
          Make your experience
          <br />
          work for <em>every opportunity.</em>
        </h1>
        <p className="intro">
          Build your career profile once. Shape each resume with care, keep
          every claim grounded, and stay in control.
        </p>
        {user ? (
          <div className="auth-card account-card" aria-live="polite">
            <p className="eyebrow">PRIVATE WORKSPACE</p>
            <p className="signed-in">Signed in as {user.email}</p>
            <div className="oauth-actions">
              {providers.google && !linkedProviders.includes('google') && (
                <a
                  className="secondary-button"
                  href={`${apiUrl}/auth/google?link=true`}
                >
                  Link Google
                </a>
              )}
              {providers.github && !linkedProviders.includes('github') && (
                <a
                  className="secondary-button"
                  href={`${apiUrl}/auth/github?link=true`}
                >
                  Link GitHub
                </a>
              )}
            </div>
            <div className="privacy-settings">
              <p className="privacy-title">Privacy choices</p>
              <label className="privacy-option">
                <input
                  type="checkbox"
                  checked={privacy.externalAiProcessingConsent}
                  onChange={(event) =>
                    setPrivacy({
                      externalAiProcessingConsent: event.target.checked,
                      modelTrainingConsent:
                        event.target.checked && privacy.modelTrainingConsent,
                    })
                  }
                />
                <span>
                  Allow personal career data to be sent to an external AI
                  provider
                </span>
              </label>
              <label className="privacy-option">
                <input
                  type="checkbox"
                  checked={privacy.modelTrainingConsent}
                  disabled={!privacy.externalAiProcessingConsent}
                  onChange={(event) =>
                    setPrivacy({
                      ...privacy,
                      modelTrainingConsent: event.target.checked,
                    })
                  }
                />
                <span>Allow career data to be used for model training</span>
              </label>
              <button className="secondary-button" onClick={savePrivacy}>
                Save privacy choices
              </button>
              <a className="text-button" href={`${apiUrl}/me/export`}>
                Download account data
              </a>
              <button
                className="text-button danger-button"
                onClick={deleteAccount}
              >
                Delete account
              </button>
            </div>
            <ProfileWorkspace />
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
            <button className="secondary-button" onClick={logout}>
              Sign out
            </button>
          </div>
        ) : (
          <div className="auth-card">
            {mode !== 'recover' && mode !== 'reset' && (
              <div className="auth-tabs" aria-label="Account actions">
                <button
                  className={mode === 'login' ? 'selected' : ''}
                  onClick={() => setMode('login')}
                >
                  Sign in
                </button>
                <button
                  className={mode === 'register' ? 'selected' : ''}
                  onClick={() => setMode('register')}
                >
                  Create account
                </button>
              </div>
            )}
            {mode !== 'recover' &&
              mode !== 'reset' &&
              (providers.google || providers.github) && (
                <div className="oauth-actions">
                  {providers.google && (
                    <a
                      className="secondary-button"
                      href={`${apiUrl}/auth/google`}
                    >
                      Continue with Google
                    </a>
                  )}
                  {providers.github && (
                    <a
                      className="secondary-button"
                      href={`${apiUrl}/auth/github`}
                    >
                      Continue with GitHub
                    </a>
                  )}
                </div>
              )}
            <form onSubmit={submit}>
              {mode !== 'reset' && (
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                  />
                </label>
              )}
              {mode !== 'recover' && (
                <label>
                  {mode === 'reset' ? 'New password' : 'Password'}
                  <input
                    name="password"
                    type="password"
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    required
                    minLength={12}
                    maxLength={72}
                  />
                  {(mode === 'register' || mode === 'reset') && (
                    <small>Use 12–72 characters.</small>
                  )}
                </label>
              )}
              <button className="primary-button" type="submit" disabled={busy}>
                {busy
                  ? 'Please wait…'
                  : mode === 'register'
                    ? 'Create private workspace'
                    : mode === 'recover'
                      ? 'Send recovery email'
                      : mode === 'reset'
                        ? 'Set new password'
                        : 'Sign in'}
              </button>
            </form>
            {mode !== 'reset' && (
              <button
                className="text-button"
                onClick={() =>
                  setMode(mode === 'recover' ? 'login' : 'recover')
                }
              >
                {mode === 'recover' ? 'Back to sign in' : 'Forgot password?'}
              </button>
            )}
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
          </div>
        )}
      </section>
      <footer>
        CAREER HISTORY, WITH CLARITY <span>PRIVATE BY DESIGN</span>
      </footer>
    </main>
  );
}
