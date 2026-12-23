'use client';

import { useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import type { User } from '@/lib/types';
import { initialAuthState } from './auth-slice';
import { makeStore } from './index';

export default function StoreProvider({ user, children }: { user?: User; children: ReactNode }) {
  const [store] = useState(() =>
    makeStore(user ? { auth: { ...initialAuthState, user } } : undefined)
  );
  return <Provider store={store}>{children}</Provider>;
}
