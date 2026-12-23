import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/session';

const PUBLIC_PAGES = ['/login', '/signup'];

// Sends people to the right page before anything renders. The API routes still check the
// session themselves, so this is for navigation, not the security boundary.
export async function proxy(req: NextRequest) {
  const user = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  const isPublic = PUBLIC_PAGES.includes(req.nextUrl.pathname);

  if (!user && !isPublic) return NextResponse.redirect(new URL('/login', req.url));
  if (user && isPublic) return NextResponse.redirect(new URL('/', req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/insights', '/login', '/signup'],
};
