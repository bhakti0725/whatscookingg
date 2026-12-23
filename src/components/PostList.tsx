import { formatPostedAt } from '@/lib/format';
import type { Post } from '@/lib/types';
import ResultsForm from './ResultsForm';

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
