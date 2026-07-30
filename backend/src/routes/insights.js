import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

function lengthBucket(text) {
  const len = (text || '').length;
  if (len < 60) return 'short (<60 chars)';
  if (len < 150) return 'medium (60-150 chars)';
  return 'long (150+ chars)';
}

router.get('/', async (req, res) => {
  try {
    const formatResult = await pool.query(
      `SELECT format,
              COUNT(*) AS post_count,
              ROUND(AVG(likes + comments)::numeric, 1) AS avg_engagement,
              ROUND(AVG(reach)::numeric, 1) AS avg_reach
       FROM posts
       WHERE user_id = $1 AND results_logged = TRUE
       GROUP BY format
       ORDER BY avg_engagement DESC NULLS LAST`,
      [req.userId]
    );

    const timeResult = await pool.query(
      `SELECT
         CASE
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 5 AND 11 THEN 'morning (5am-12pm)'
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 12 AND 16 THEN 'afternoon (12pm-5pm)'
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 17 AND 21 THEN 'evening (5pm-10pm)'
           ELSE 'night (10pm-5am)'
         END AS time_window,
         COUNT(*) AS post_count,
         ROUND(AVG(likes + comments)::numeric, 1) AS avg_engagement
       FROM posts
       WHERE user_id = $1 AND results_logged = TRUE
       GROUP BY time_window
       ORDER BY avg_engagement DESC NULLS LAST`,
      [req.userId]
    );

    const hashtagResult = await pool.query(
      `SELECT tag AS hashtag,
              COUNT(*) AS post_count,
              ROUND(AVG(likes + comments)::numeric, 1) AS avg_engagement
       FROM posts, UNNEST(hashtags) AS tag
       WHERE user_id = $1 AND results_logged = TRUE
       GROUP BY tag
       ORDER BY avg_engagement DESC NULLS LAST
       LIMIT 10`,
      [req.userId]
    );

    const postsResult = await pool.query(
      `SELECT caption_text, likes, comments
       FROM posts
       WHERE user_id = $1 AND results_logged = TRUE`,
      [req.userId]
    );

    const buckets = {};
    let questionTotal = { engagement: 0, count: 0 };
    let statementTotal = { engagement: 0, count: 0 };
    let emojiTotal = { engagement: 0, count: 0 };
    let noEmojiTotal = { engagement: 0, count: 0 };

    for (const post of postsResult.rows) {
      const engagement = (post.likes || 0) + (post.comments || 0);
      const bucket = lengthBucket(post.caption_text);

      if (!buckets[bucket]) buckets[bucket] = { engagement: 0, count: 0 };
      buckets[bucket].engagement += engagement;
      buckets[bucket].count += 1;

      const hasQuestion = (post.caption_text || '').includes('?');
      if (hasQuestion) {
        questionTotal.engagement += engagement;
        questionTotal.count += 1;
      } else {
        statementTotal.engagement += engagement;
        statementTotal.count += 1;
      }

      const emojiMatches = (post.caption_text || '').match(EMOJI_REGEX);
      if (emojiMatches && emojiMatches.length > 0) {
        emojiTotal.engagement += engagement;
        emojiTotal.count += 1;
      } else {
        noEmojiTotal.engagement += engagement;
        noEmojiTotal.count += 1;
      }
    }

    const avg = (total) => (total.count > 0 ? Math.round((total.engagement / total.count) * 10) / 10 : null);

    const captionLength = Object.entries(buckets).map(([bucket, data]) => ({
      bucket,
      post_count: data.count,
      avg_engagement: avg(data),
    }));

    res.json({
      byFormat: formatResult.rows,
      byTimeWindow: timeResult.rows,
      topHashtags: hashtagResult.rows,
      captionLength,
      captionTone: {
        withQuestion: { avg_engagement: avg(questionTotal), post_count: questionTotal.count },
        withoutQuestion: { avg_engagement: avg(statementTotal), post_count: statementTotal.count },
      },
      emojiUsage: {
        withEmoji: { avg_engagement: avg(emojiTotal), post_count: emojiTotal.count },
        withoutEmoji: { avg_engagement: avg(noEmojiTotal), post_count: noEmojiTotal.count },
      },
      totalLoggedPosts: postsResult.rows.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not compute insights' });
  }
});

export default router;
