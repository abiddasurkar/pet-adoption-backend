import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyGoogleIdToken, DEFAULT_GOOGLE_CLIENT_ID } from '../src/utils/googleAuth.js';

const futureExp = () => String(Math.floor(Date.now() / 1000) + 3600);

const mockFetch = (status, body) => async () => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

test('verifyGoogleIdToken returns normalized profile for valid token', async () => {
  const profile = await verifyGoogleIdToken('valid-token', {
    fetchImpl: mockFetch(200, {
      iss: 'https://accounts.google.com',
      aud: DEFAULT_GOOGLE_CLIENT_ID,
      exp: futureExp(),
      email: 'Abid@Example.com',
      email_verified: 'true',
      name: 'Abid',
      sub: '12345',
    }),
  });

  assert.equal(profile.email, 'abid@example.com');
  assert.equal(profile.name, 'Abid');
  assert.equal(profile.sub, '12345');
});

test('verifyGoogleIdToken rejects missing token with 400', async () => {
  await assert.rejects(
    () => verifyGoogleIdToken(''),
    (err) => err.statusCode === 400
  );
});

test('verifyGoogleIdToken rejects audience mismatch with 401', async () => {
  await assert.rejects(
    () =>
      verifyGoogleIdToken('token', {
        fetchImpl: mockFetch(200, {
          iss: 'accounts.google.com',
          aud: 'wrong-client-id',
          exp: futureExp(),
          email: 'abid@example.com',
          email_verified: true,
        }),
      }),
    (err) => err.statusCode === 401 && /audience/i.test(err.message)
  );
});

test('verifyGoogleIdToken rejects expired token with 401', async () => {
  await assert.rejects(
    () =>
      verifyGoogleIdToken('token', {
        fetchImpl: mockFetch(200, {
          iss: 'accounts.google.com',
          aud: DEFAULT_GOOGLE_CLIENT_ID,
          exp: '1000',
          email: 'abid@example.com',
          email_verified: true,
        }),
      }),
    (err) => err.statusCode === 401 && /expired/i.test(err.message)
  );
});
