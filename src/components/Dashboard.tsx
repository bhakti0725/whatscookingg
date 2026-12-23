'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPosts, selectPendingCount, selectPosts } from '@/store/posts-slice';
import LoadError from './LoadError';
import PostForm from './PostForm';
import PostList from './PostList';

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const posts = useAppSelector(selectPosts);
  const pendingCount = useAppSelector(selectPendingCount);
  const { status, error } = useAppSelector((state) => state.posts);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchPosts());
  }, [status, dispatch]);

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">Post log</span>
        <h1>Every post, one place</h1>
        <p>
          {status === 'ready'
            ? `${posts.length} ${posts.length === 1 ? 'post' : 'posts'} logged${
                pendingCount > 0 ? ` · ${pendingCount} waiting on results` : ''
              }`
            : 'Your posts and how they did'}
        </p>
      </div>

      <div className="grid-2">
        <PostForm />
        {status === 'failed' ? (
          <LoadError message={error!} onRetry={() => dispatch(fetchPosts())} />
        ) : status === 'ready' ? (
          <PostList posts={posts} />
        ) : (
          <p role="status">Loading posts…</p>
        )}
      </div>
    </div>
  );
}
