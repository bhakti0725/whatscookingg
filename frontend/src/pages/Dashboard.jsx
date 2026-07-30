import { useEffect, useState } from 'react';
import api from '../api';
import PostForm from '../components/PostForm';
import PostList from '../components/PostList';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/posts').then((res) => {
      setPosts(res.data);
      setLoading(false);
    });
  }, []);

  function handleCreated(post) {
    setPosts((prev) => [post, ...prev]);
  }

  function handleUpdated(updated) {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }

  const pendingCount = posts.filter((p) => !p.results_logged).length;

  return (
    <div className="container">
      <div className="page-header">
        <span className="eyebrow">Post log</span>
        <h1>Every post, one place</h1>
        <p>
          {posts.length} posts logged{pendingCount > 0 && ` · ${pendingCount} waiting on results`}
        </p>
      </div>

      <div className="grid-2">
        <PostForm onCreated={handleCreated} />
        {loading ? <p>Loading…</p> : <PostList posts={posts} onUpdated={handleUpdated} />}
      </div>
    </div>
  );
}
