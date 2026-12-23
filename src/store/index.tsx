'use client';

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useState, type ReactNode } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import type { User } from '@/lib/types';
import auth, { initialAuthState } from './auth-slice';
import insights from './insights-slice';
import posts from './posts-slice';

const rootReducer = combineReducers({ auth, posts, insights });

// A function, not a shared store: on the server each request must get its own,
// otherwise one user's data could end up in another user's page.
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type RootState = ReturnType<typeof rootReducer>;
type AppDispatch = ReturnType<typeof makeStore>['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function StoreProvider({ user, children }: { user?: User; children: ReactNode }) {
  const [store] = useState(() =>
    makeStore(user ? { auth: { ...initialAuthState, user } } : undefined)
  );
  return <Provider store={store}>{children}</Provider>;
}
