type Connection = {
  accessToken: string;
  accountEmail: string;
};

/** Builds the web app URL that starts a connection. */
export function createAuthorizationUrl(appOrigin: string, redirectUri: string, state: string) {
  const url = new URL('/api/extension/authorize', appOrigin);

  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);

  return url.toString();
}

/** Reads the connection from the final redirect, or null when it does not belong to this attempt. */
export function parseConnection(redirectUrl: string | undefined, state: string): Connection | null {
  if (!redirectUrl) {
    return null;
  }

  const result = new URLSearchParams(new URL(redirectUrl).hash.slice(1));
  const accessToken = result.get('access_token');
  const accountEmail = result.get('email');

  if (!accessToken || !accountEmail || result.get('state') !== state) {
    return null;
  }

  return { accessToken, accountEmail };
}
