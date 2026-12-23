import bcrypt from 'bcryptjs';
import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, jsonError, readBody, sessionResponse } from '@/lib/auth';
import { getPool } from '@/lib/db';
import type { User } from '@/lib/types';

/** Log in */
export async function POST(req: NextRequest) {
  const { email, password } = await readBody(req);

  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    return jsonError('email and password are required', 400);
  }

  try {
    const { rows } = await getPool().query<User & { password_hash: string }>(
      'SELECT id, username, email, password_hash FROM users WHERE email = $1',
      [email.trim()]
    );
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return jsonError('Invalid email or password', 401);
    }

    return await sessionResponse({ id: user.id, username: user.username, email: user.email }, 200);
  } catch (err) {
    console.error(err);
    return jsonError('Could not log in', 500);
  }
}

/** Log out */
export function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
