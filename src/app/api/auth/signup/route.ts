import bcrypt from 'bcryptjs';
import type { NextRequest } from 'next/server';
import { jsonError, readBody, sessionResponse } from '@/lib/api-server';
import { getPool } from '@/lib/db';
import type { User } from '@/lib/types';

const UNIQUE_VIOLATION = '23505';

export async function POST(req: NextRequest) {
  const { username, email, password } = await readBody(req);

  if (
    typeof username !== 'string' ||
    !username.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string'
  ) {
    return jsonError('username, email and password are required', 400);
  }
  if (username.trim().length > 50) return jsonError('Username must be 50 characters or fewer', 400);
  if (email.trim().length > 255) return jsonError('Email is too long', 400);
  if (password.length < 8) return jsonError('Password must be at least 8 characters', 400);

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await getPool().query<User>(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3) RETURNING id, username, email`,
      [username.trim(), email.trim(), passwordHash]
    );
    return await sessionResponse(rows[0], 201);
  } catch (err) {
    // Let the database's UNIQUE constraints decide, so two signups at once can't both win.
    if ((err as { code?: string }).code === UNIQUE_VIOLATION) {
      return jsonError('Username or email already in use', 409);
    }
    console.error(err);
    return jsonError('Could not create account', 500);
  }
}
