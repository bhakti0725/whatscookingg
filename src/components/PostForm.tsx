'use client';

import { useState, type FormEvent } from 'react';
import type { PostFormat } from '@/lib/types';
import { useAppDispatch } from '@/store/hooks';
import { createPost } from '@/store/posts-slice';

function parseHashtags(input: string): string[] {
  const tags = input
    .split(',')
    .map((tag) => tag.trim().replace(/^#/, ''))
    .filter(Boolean);
  return [...new Set(tags)];
}

export default function PostForm() {
  const dispatch = useAppDispatch();
  const [format, setFormat] = useState<PostFormat>('reel');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [postedAt, setPostedAt] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!postedAt) {
      setError('Pick when this post went live');
      return;
    }

    setSaving(true);
    try {
      await dispatch(
        createPost({
          format,
          caption_text: caption,
          hashtags: parseHashtags(hashtags),
          posted_at: postedAt,
        })
      ).unwrap();
      setFormat('reel');
      setCaption('');
      setHashtags('');
      setPostedAt('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="section-title">Log a post</h2>
      <p className="section-subtitle">Add it now, come back in 24-48h to log results.</p>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <div className="field">
        <label htmlFor="format">Format</label>
        <select
          id="format"
          value={format}
          onChange={(e) => setFormat(e.target.value as PostFormat)}
        >
          <option value="reel">Reel</option>
          <option value="carousel">Carousel</option>
          <option value="single">Single image</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="caption">Caption</label>
        <textarea
          id="caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="What did you write?"
        />
      </div>

      <div className="field">
        <label htmlFor="hashtags">Hashtags (comma separated)</label>
        <input
          id="hashtags"
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
          placeholder="reels, contentcreator, smallbiz"
        />
      </div>

      <div className="field">
        <label htmlFor="postedAt">Posted at</label>
        <input
          id="postedAt"
          type="datetime-local"
          value={postedAt}
          onChange={(e) => setPostedAt(e.target.value)}
        />
      </div>

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? 'Logging…' : 'Log post'}
      </button>
    </form>
  );
}
