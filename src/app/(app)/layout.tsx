import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import { SESSION_COOKIE, verifySession } from '@/lib/session';
import StoreProvider from '@/store/StoreProvider';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) redirect('/login');

  return (
    <StoreProvider user={user}>
      <div className="app-shell">
        <Navbar />
        <main>{children}</main>
      </div>
    </StoreProvider>
  );
}
