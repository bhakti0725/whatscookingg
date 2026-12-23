import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from './session';
import type { User } from './types';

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
