import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { NextResponse, type NextRequest } from 'next/server';
import type { User } from './types';

export const SESSION_COOKIE = 'pulse_session';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function secret(): Uint8Array {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

function signSession(user: User): Promise<string> {
  return new SignJWT({ username: user.username, email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret());
}

export async function verifySession(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const key = secret();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    return {
      id: Number(payload.sub),
      username: String(payload.username),
      email: String(payload.email),
    };
  } catch {
    return null; // expired or tampered with
  }
}

// httpOnly: page scripts can't read it. sameSite=lax: other sites can't send it on writes.
const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: THIRTY_DAYS,
};

export function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Parses a JSON object body. Returns {} for anything else, so field checks can reject it. */
export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  return body && typeof body === 'object' && !Array.isArray(body) ? body : {};
}

export async function sessionResponse(user: User, status: number) {
  const res = NextResponse.json({ user }, { status });
  res.cookies.set(SESSION_COOKIE, await signSession(user), sessionCookieOptions);
  return res;
}

/** Wraps a handler: 401 without a valid session, 500 with a safe message if it throws. */
export function withUser<Ctx>(
  failureMessage: string,
  handler: (req: NextRequest, user: User, ctx: Ctx) => Promise<NextResponse>
) {
  return async (req: NextRequest, ctx: Ctx) => {
    try {
      const user = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
      if (!user) return jsonError('Please log in again', 401);
      return await handler(req, user, ctx);
    } catch (err) {
      console.error(err);
      return jsonError(failureMessage, 500);
    }
  };
}
