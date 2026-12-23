import type { ReactNode } from 'react';
import { StoreProvider } from '@/store';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <main className="auth-shell">
        <div className="card auth-card">{children}</div>
      </main>
    </StoreProvider>
  );
}
