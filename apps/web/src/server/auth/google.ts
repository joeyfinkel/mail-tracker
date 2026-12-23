import { z } from 'zod';

import { createToken, hashToken } from './crypto';

const AUTHORIZATION_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

type GoogleClient = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export type LoginAttempt = {
  nonce: string;
  returnTo?: string | undefined;
  state: string;
  verifier: string;
};

export type GoogleIdentity = {
  email: string;
  emailVerified: boolean;
  name: string | null;
  subject: string;
};

const loginAttemptSchema = z.object({ nonce: z.string(), returnTo: z.string().optional(), state: z.string(), verifier: z.string() });
const tokenResponseSchema = z.object({ id_token: z.string() });
const claimsSchema = z.object({
  aud: z.string(),
  email: z.email(),
  email_verified: z.boolean(),
  exp: z.number(),
  iss: z.enum(['https://accounts.google.com', 'accounts.google.com']),
  name: z.string().optional(),
  nonce: z.string(),
  sub: z.string().min(1),
});

export async function startGoogleLogin({ clientId, redirectUri }: Omit<GoogleClient, 'clientSecret'>) {
  const attempt: LoginAttempt = { nonce: createToken(), state: createToken(), verifier: createToken() };
  const url = new URL(AUTHORIZATION_ENDPOINT);

  url.search = new URLSearchParams({
    client_id: clientId,
    code_challenge: await hashToken(attempt.verifier),
    code_challenge_method: 'S256',
    nonce: attempt.nonce,
    prompt: 'select_account',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: attempt.state,
  }).toString();

  return { attempt, url };
}

export function parseLoginAttempt(value: string | null) {
  try {
    return loginAttemptSchema.parse(JSON.parse(value ?? ''));
  } catch {
    return null;
  }
}

function decodeClaims(idToken: string): unknown {
  const payload = idToken.split('.')[1] ?? '';
  const bytes = Uint8Array.from(atob(payload.replaceAll('-', '+').replaceAll('_', '/')), (character) => character.charCodeAt(0));

  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function finishGoogleLogin(
  { clientId, clientSecret, redirectUri }: GoogleClient,
  { attempt, code }: { attempt: LoginAttempt; code: string },
  fetcher: typeof fetch = fetch,
): Promise<GoogleIdentity> {
  const response = await fetcher(TOKEN_ENDPOINT, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: attempt.verifier,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    }),
  });

  if (!response.ok) {
    throw new Error(`Google rejected the login code with status ${response.status}`);
  }

  // The token arrives directly from Google over TLS, which OpenID Connect Core 3.1.3.7 accepts in place of a signature check.
  const { id_token: idToken } = tokenResponseSchema.parse(await response.json());
  const claims = claimsSchema.parse(decodeClaims(idToken));

  if (claims.aud !== clientId || claims.nonce !== attempt.nonce || claims.exp * 1000 <= Date.now()) {
    throw new Error('Google returned an identity that does not match this login');
  }

  return {
    email: claims.email,
    emailVerified: claims.email_verified,
    name: claims.name ?? null,
    subject: claims.sub,
  };
}
