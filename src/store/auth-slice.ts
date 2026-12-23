import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '@/lib/api-client';
import type { User } from '@/lib/types';

interface AuthState {
  user: User | null;
  status: 'idle' | 'loading';
  error: string | null;
}

export const initialAuthState: AuthState = { user: null, status: 'idle', error: null };

export const login = createAsyncThunk('auth/login', (body: { email: string; password: string }) =>
  api<{ user: User }>('/auth/login', 'POST', body)
);

export const signup = createAsyncThunk(
  'auth/signup',
  (body: { username: string; email: string; password: string }) =>
    api<{ user: User }>('/auth/signup', 'POST', body)
);

export const logout = createAsyncThunk('auth/logout', () =>
  api<{ ok: true }>('/auth/logout', 'POST')
);

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {},
  extraReducers: (builder) => {
    for (const thunk of [login, signup]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.status = 'loading';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.status = 'idle';
          state.user = action.payload.user;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.status = 'idle';
          state.error = action.error.message ?? 'Something went wrong';
        });
    }
  },
});

export default authSlice.reducer;
