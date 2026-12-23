'use client';

import { useState, type FormEvent } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { saveResults } from '@/store/posts-slice';

const FIELDS = [
  { name: 'likes', label: 'Likes' },
  { name: 'comments', label: 'Comments' },
  { name: 'reach', label: 'Reach' },
] as const;

export default function ResultsForm({ postId }: { postId: number }) {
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
