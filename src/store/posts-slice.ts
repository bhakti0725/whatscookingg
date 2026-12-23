import {
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit';
import { api } from '@/lib/api-client';
import type { NewPost, Post, PostResults } from '@/lib/types';
import type { RootState } from './index';

// Stores posts as { ids, entities }, sorted newest first, so updating one is a direct lookup.
const postsAdapter = createEntityAdapter<Post>({
  sortComparer: (a, b) => b.posted_at.localeCompare(a.posted_at) || b.id - a.id,
});

const initialState = postsAdapter.getInitialState({
  status: 'idle' as 'idle' | 'loading' | 'ready' | 'failed',
  error: null as string | null,
});

export const fetchPosts = createAsyncThunk('posts/fetch', () => api<Post[]>('/posts'));

export const createPost = createAsyncThunk('posts/create', (post: NewPost) =>
  api<Post>('/posts', 'POST', post)
);

export const saveResults = createAsyncThunk(
  'posts/saveResults',
  ({ id, results }: { id: number; results: PostResults }) =>
    api<Post>(`/posts/${id}/results`, 'PUT', results)
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'ready';
        // Merge rather than replace, so a post logged while this was loading isn't lost.
        postsAdapter.upsertMany(state, action.payload);
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not fetch posts';
      })
      .addCase(createPost.fulfilled, postsAdapter.addOne)
      .addCase(saveResults.fulfilled, postsAdapter.upsertOne);
  },
});

export const { selectAll: selectPosts } = postsAdapter.getSelectors(
  (state: RootState) => state.posts
);

export const selectPendingCount = createSelector(
  selectPosts,
  (posts) => posts.filter((post) => !post.results_logged).length
);

export default postsSlice.reducer;
