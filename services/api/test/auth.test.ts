import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { AddressInfo } from 'node:net';

process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'nexora-test-session-secret-at-least-32';
const { createApp } = await import('../src/app.js');
const { selectVerifiedProviderEmail } = await import('../src/auth/oauth.js');

const server = createApp().listen(0);
let baseUrl: string;

before(async () => {
  await new Promise<void>((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
});

describe('authentication boundaries', () => {
  it('selects a verified GitHub address and skips unverified addresses', () => {
    const selected = selectVerifiedProviderEmail('github', [
      { value: 'private@example.invalid', primary: true, verified: false },
      { value: 'verified@example.invalid', primary: false, verified: true },
    ]);
    assert.equal(selected?.value, 'verified@example.invalid');
  });

  it('rejects OAuth profiles with no verified address', () => {
    assert.equal(
      selectVerifiedProviderEmail('github', [
        { value: 'unverified@example.invalid', primary: true, verified: false },
      ]),
      undefined,
    );
  });

  it('requires a signed-in user for workspace reads', async () => {
    const response = await fetch(`${baseUrl}/me`);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), {
      error: 'authentication_required',
    });
  });

  it('requires an authenticated owner for profile records and proposals', async () => {
    const profile = await fetch(`${baseUrl}/me/profile`);
    assert.equal(profile.status, 401);
    assert.deepEqual(await profile.json(), {
      error: 'authentication_required',
    });

    const proposal = await fetch(`${baseUrl}/me/profile/proposals`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    });
    assert.equal(proposal.status, 401);
    assert.deepEqual(await proposal.json(), {
      error: 'authentication_required',
    });
  });

  it('rejects malformed registration before database access', async () => {
    const response = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'bad-email', password: 'short' }),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'invalid_credentials' });
  });

  it('reports the configured OAuth providers without exposing credentials', async () => {
    const response = await fetch(`${baseUrl}/auth/providers`);
    assert.equal(response.status, 200);
    const providers = await response.json();
    assert.deepEqual(Object.keys(providers).sort(), ['github', 'google']);
    assert.equal(typeof providers.google, 'boolean');
    assert.equal(typeof providers.github, 'boolean');
  });

  it('rejects cross-origin state-changing requests', async () => {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        origin: 'https://untrusted.example',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email: 'user@example.com',
        password: 'a-long-test-password',
      }),
    });
    assert.equal(response.status, 403);
  });
});
