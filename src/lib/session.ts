import { SignJWT, jwtVerify } from 'jose';
import type { User } from './types';

export const SESSION_COOKIE = 'pulse_session';
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function secret(): Uint8Array {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  return new TextEncoder().encode(process.env.JWT_SECRET);
}

export function signSession(user: User): Promise<string> {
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
export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: THIRTY_DAYS,
};
