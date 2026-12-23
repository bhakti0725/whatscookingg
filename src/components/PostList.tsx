'use client';

import { useState, type FormEvent } from 'react';
import type { Post } from '@/lib/types';
import { useAppDispatch } from '@/store';
import { saveResults } from '@/store/posts-slice';

// posted_at has no timezone, so read it and print it in the same one to leave it unchanged.
const formatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

function formatPostedAt(postedAt: string): string {
  return formatter.format(new Date(`${postedAt}Z`));
}

const FIELDS = [
  { name: 'likes', label: 'Likes' },
  { name: 'comments', label: 'Comments' },
  { name: 'reach', label: 'Reach' },
] as const;

function ResultsForm({ postId }: { postId: number }) {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState({ likes: '', comments: '', reach: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await dispatch(
        saveResults({
          id: postId,
          results: {
            likes: Number(values.likes),
            comments: Number(values.comments),
            reach: Number(values.reach),
          },
        })
      ).unwrap(); // on success the list swaps this form for the results
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form className="results-form" onSubmit={handleSubmit}>
      {FIELDS.map(({ name, label }) => (
        <input
          key={name}
          type="number"
          min={0}
          max={2147483647}
          step={1}
          aria-label={label}
          placeholder={label}
          value={values[name]}
          onChange={(e) => setValues((prev) => ({ ...prev, [name]: e.target.value }))}
        />
      ))}
      <button className="btn btn-ghost btn-small" type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save results'}
      </button>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default function PostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="card empty-state">
        <p>No posts logged yet. Add your first one with the form.</p>
      </div>
    );
  }

  return (
    <ul className="post-list" aria-label="Logged posts">
      {posts.map((post) => (
        <li className="post-row" key={post.id}>
          <div className="post-row-top">
            <span className={`badge badge-${post.format}`}>{post.format}</span>
            <time className="post-date" dateTime={post.posted_at}>
              {formatPostedAt(post.posted_at)}
            </time>
          </div>

          {post.caption_text && <p className="post-caption">{post.caption_text}</p>}

          {post.hashtags.length > 0 && (
            <div className="post-hashtags">{post.hashtags.map((tag) => `#${tag}`).join('  ')}</div>
          )}

          {post.results_logged ? (
            <div className="results-summary">
              <span>
                <strong>{post.likes}</strong> likes
              </span>
              <span>
                <strong>{post.comments}</strong> comments
              </span>
              <span>
                <strong>{post.reach}</strong> reach
              </span>
            </div>
          ) : (
            <ResultsForm postId={post.id} />
          )}
        </li>
      ))}
    </ul>
  );
}
