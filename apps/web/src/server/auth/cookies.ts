export const SESSION_COOKIE = '__Host-session';
export const LOGIN_COOKIE = '__Host-login';

export function readCookie(request: Request, name: string) {
  const cookies = request.headers.get('cookie')?.split(';') ?? [];
  const match = cookies.map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

export function serializeCookie(name: string, value: string, maxAgeSeconds: number) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

export function expireCookie(name: string) {
  return serializeCookie(name, '', 0);
}
