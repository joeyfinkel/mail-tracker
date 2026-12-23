import { describe, expect, test } from 'vitest';

import { createAuthorizationUrl, parseConnection } from './connection';

const redirectUri = 'https://abc.chromiumapp.org/';

describe('extension connection', () => {
  test('asks the web app to return to this extension', () => {
    const url = new URL(createAuthorizationUrl('https://mail.example.com', redirectUri, 'state-1'));

    expect(url.pathname).toBe('/api/extension/authorize');
    expect(url.searchParams.get('redirect_uri')).toBe(redirectUri);
    expect(url.searchParams.get('state')).toBe('state-1');
  });

  test('reads the connection for the matching attempt', () => {
    const url = `${redirectUri}#access_token=token&email=owner%40example.com&state=state-1`;

    expect(parseConnection(url, 'state-1')).toEqual({ accessToken: 'token', accountEmail: 'owner@example.com' });
    expect(parseConnection(url, 'other')).toBeNull();
  });

  test('treats a closed window as no connection', () => {
    expect(parseConnection(undefined, 'state-1')).toBeNull();
    expect(parseConnection(redirectUri, 'state-1')).toBeNull();
  });
});
