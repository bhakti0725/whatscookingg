import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '@/lib/api-client';
import type { Insights } from '@/lib/types';
import { saveResults } from './posts-slice';

interface InsightsState {
  data: Insights | null;
  status: 'idle' | 'loading' | 'ready' | 'failed';
  error: string | null;
}

const initialState: InsightsState = { data: null, status: 'idle', error: null };

export const fetchInsights = createAsyncThunk('insights/fetch', () => api<Insights>('/insights'));

const insightsSlice = createSlice({
  name: 'insights',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInsights.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchInsights.fulfilled, (state, action) => {
        state.status = 'ready';
        state.data = action.payload;
      })
      .addCase(fetchInsights.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load insights';
      })
      // New results change every average, so mark the cached insights as out of date.
      .addCase(saveResults.fulfilled, (state) => {
        state.status = 'idle';
      });
  },
});

export default insightsSlice.reducer;
