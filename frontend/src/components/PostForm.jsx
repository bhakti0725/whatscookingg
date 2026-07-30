import { useState } from 'react';
import api from '../api';

export default function PostForm({ onCreated }) {
  const [format, setFormat] = useState('reel');
  const [captionText, setCaptionText] = useState('');
  const [hashtagsInput, setHashtagsInput] = useState('');
  const [postedAt, setPostedAt] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!postedAt) {
      setError('Pick when this post went live');
      return;
    }

    setLoading(true);

    const hashtags = hashtagsInput
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    try {
      const res = await api.post('/posts', {
        format,
        caption_text: captionText,
        hashtags,
        posted_at: postedAt,
      });
      onCreated(res.data);
      setCaptionText('');
      setHashtagsInput('');
      setPostedAt('');
      setFormat('reel');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not log post');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3 className="section-title">Log a post</h3>
      <p className="section-subtitle">Add it now, come back in 24-48h to log results.</p>

      {error && <div className="error-banner">{error}</div>}

      <div className="field">
        <label htmlFor="format">Format</label>
        <select id="format" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="reel">Reel</option>
          <option value="carousel">Carousel</option>
          <option value="single">Single image</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="caption">Caption</label>
        <textarea
          id="caption"
          value={captionText}
          onChange={(e) => setCaptionText(e.target.value)}
          placeholder="What did you write?"
        />
      </div>

      <div className="field">
        <label htmlFor="hashtags">Hashtags (comma separated)</label>
        <input
          id="hashtags"
          value={hashtagsInput}
          onChange={(e) => setHashtagsInput(e.target.value)}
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

      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? 'Logging…' : 'Log post'}
      </button>
    </form>
  );
}
