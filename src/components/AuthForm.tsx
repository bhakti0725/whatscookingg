'use client';

import { useState, type FormEvent } from 'react';
import { login, signup } from '@/store/auth-slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { goTo } from '@/lib/navigate';

const COPY = {
  login: { submit: 'Log in', busy: 'Logging in…' },
  signup: { submit: 'Create account', busy: 'Creating account…' },
};

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { status, error, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const isSignup = mode === 'signup';
  const busy = status === 'loading' || user !== null; // stay busy while the dashboard loads

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const action = isSignup ? signup({ username, email, password }) : login({ email, password });
    const result = await dispatch(action);
    if (result.meta.requestStatus === 'fulfilled') goTo('/');
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {isSignup && (
        <div className="field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={50}
            required
          />
        </div>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={isSignup ? 8 : undefined}
          required
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? COPY[mode].busy : COPY[mode].submit}
      </button>
    </form>
  );
}
