const GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';
export const DEFAULT_GOOGLE_CLIENT_ID =
  '758239824773-8g5ata2g7l1gnaukhmd0qt8eqfc342u3.apps.googleusercontent.com';

export async function verifyGoogleIdToken(
  idToken,
  {
    fetchImpl = fetch,
    expectedClientId = process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID,
  } = {}
) {
  if (!idToken || typeof idToken !== 'string') {
    const err = new Error('Google ID token is required');
    err.statusCode = 400;
    throw err;
  }

  let resp;
  try {
    resp = await fetchImpl(
      `${GOOGLE_TOKENINFO_URL}?id_token=${encodeURIComponent(idToken)}`
    );
  } catch (networkErr) {
    const err = new Error('Failed to contact Google authentication service');
    err.statusCode = 502;
    throw err;
  }

  if (!resp.ok) {
    const err = new Error('Invalid or expired Google ID token');
    err.statusCode = 401;
    throw err;
  }

  const data = await resp.json();

  if (!['accounts.google.com', 'https://accounts.google.com'].includes(data.iss)) {
    const err = new Error('Invalid Google token issuer');
    err.statusCode = 401;
    throw err;
  }

  if (expectedClientId && data.aud !== expectedClientId) {
    const err = new Error('Google token audience mismatch');
    err.statusCode = 401;
    throw err;
  }

  const exp = Number(data.exp || 0);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    const err = new Error('Google token has expired');
    err.statusCode = 401;
    throw err;
  }

  const emailVerified =
    data.email_verified === true || data.email_verified === 'true';
  if (!data.email || !emailVerified) {
    const err = new Error('Verified Google email is required');
    err.statusCode = 401;
    throw err;
  }

  return {
    email: String(data.email).toLowerCase().trim(),
    name: data.name || String(data.email).split('@')[0],
    picture: data.picture || '',
    sub: data.sub || '',
  };
}
