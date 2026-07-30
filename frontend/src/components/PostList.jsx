import { useState } from 'react';
import api from '../api';

const FORMAT_LABEL = {
  reel: 'reel',
  carousel: 'carousel',
  single: 'single',
};

function ResultsForm({ post, onUpdated }) {
  const [likes, setLikes] = useState('');
  const [comments, setComments] = useState('');
  const [reach, setReach] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await api.put(`/posts/${post.id}/results`, {
        likes: Number(likes) || 0,
        comments: Number(comments) || 0,
        reach: Number(reach) || 0,
      });
      onUpdated(res.data);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="results-form">
      <input placeholder="Likes" value={likes} onChange={(e) => setLikes(e.target.value)} />
      <input placeholder="Comments" value={comments} onChange={(e) => setComments(e.target.value)} />
      <input placeholder="Reach" value={reach} onChange={(e) => setReach(e.target.value)} />
      <button className="btn btn-ghost btn-small" onClick={handleSave} disabled={saving}>
        {saving ? 'Saving…' : 'Save results'}
      </button>
    </div>
  );
}

export default function PostList({ posts, onUpdated }) {
  if (posts.length === 0) {
    return (
      <div className="card empty-state">
        <p>No posts logged yet. Add your first one on the left.</p>
      </div>
    );
  }

  return (
    <div className="post-list">
      {posts.map((post) => (
        <div className="post-row" key={post.id}>
          <div className="post-row-top">
            <span className={`badge badge-${post.format}`}>{FORMAT_LABEL[post.format]}</span>
            <span className="post-date">
              {new Date(post.posted_at).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </span>
          </div>

          {post.caption_text && <p className="post-caption">{post.caption_text}</p>}

          {post.hashtags && post.hashtags.length > 0 && (
            <div className="post-hashtags">{post.hashtags.map((tag) => `#${tag}`).join('  ')}</div>
          )}

          {post.results_logged ? (
            <div className="results-summary">
              <span>
                <strong>{post.likes}</strong>likes
              </span>
              <span>
                <strong>{post.comments}</strong>comments
              </span>
              <span>
                <strong>{post.reach}</strong>reach
              </span>
            </div>
          ) : (
            <ResultsForm post={post} onUpdated={onUpdated} />
          )}
        </div>
      ))}
    </div>
  );
}
