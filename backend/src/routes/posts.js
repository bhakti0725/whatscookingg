import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM posts WHERE user_id = $1 ORDER BY posted_at DESC',
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch posts' });
  }
});

router.post('/', async (req, res) => {
  const { format, caption_text, hashtags, posted_at } = req.body;

  if (!format || !posted_at) {
    return res.status(400).json({ error: 'format and posted_at are required' });
  }

  if (!['reel', 'carousel', 'single'].includes(format)) {
    return res.status(400).json({ error: 'format must be reel, carousel or single' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO posts (user_id, format, caption_text, hashtags, posted_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.userId, format, caption_text || '', hashtags || [], posted_at]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create post' });
  }
});

router.put('/:id/results', async (req, res) => {
  const { id } = req.params;
  const { likes, comments, reach } = req.body;

  try {
    const result = await pool.query(
      `UPDATE posts
       SET likes = $1, comments = $2, reach = $3, results_logged = TRUE
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [likes ?? 0, comments ?? 0, reach ?? 0, id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update results' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM posts WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not delete post' });
  }
});

export default router;
