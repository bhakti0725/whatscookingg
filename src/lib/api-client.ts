import { goTo } from './navigate';

/** fetch wrapper for our own /api routes. Throws an Error with the server's message. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // An expired session on a page that needs one: go back to the login screen.
    // A 401 from the login form itself just means a wrong password.
    if (res.status === 401 && !path.startsWith('/auth/')) goTo('/login');
    throw new Error(data?.error ?? 'Something went wrong');
  }

  return data as T;
}
