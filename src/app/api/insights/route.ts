import { NextResponse } from 'next/server';
import { withUser } from '@/lib/api-server';
import { analyseCaptions, type CaptionRow } from '@/lib/caption-insights';
import { getPool } from '@/lib/db';
import type { Insights } from '@/lib/types';

// Postgres returns COUNT and NUMERIC as strings, so cast them to get real JSON numbers.
const AVERAGES = `COUNT(*)::int AS post_count,
       ROUND(AVG(likes + comments), 1)::float8 AS avg_engagement`;

const BY_FORMAT = `
  SELECT format, ${AVERAGES}, ROUND(AVG(reach), 1)::float8 AS avg_reach
  FROM posts
  WHERE user_id = $1 AND results_logged
  GROUP BY format
  ORDER BY avg_engagement DESC NULLS LAST`;

const BY_TIME_WINDOW = `
  SELECT CASE
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 5 AND 11 THEN 'morning (5am-12pm)'
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 12 AND 16 THEN 'afternoon (12pm-5pm)'
           WHEN EXTRACT(HOUR FROM posted_at) BETWEEN 17 AND 21 THEN 'evening (5pm-10pm)'
           ELSE 'night (10pm-5am)'
         END AS time_window, ${AVERAGES}
  FROM posts
  WHERE user_id = $1 AND results_logged
  GROUP BY time_window
  ORDER BY avg_engagement DESC NULLS LAST`;

const TOP_HASHTAGS = `
  SELECT tag AS hashtag, ${AVERAGES}
  FROM posts, UNNEST(hashtags) AS tag
  WHERE user_id = $1 AND results_logged
  GROUP BY tag
  ORDER BY avg_engagement DESC NULLS LAST, tag
  LIMIT 10`;

const CAPTIONS = `
  SELECT caption_text, likes, comments
  FROM posts
  WHERE user_id = $1 AND results_logged`;

export const GET = withUser('Could not compute insights', async (_req, user) => {
  const pool = getPool();
  const [byFormat, byTimeWindow, topHashtags, captions] = await Promise.all([
    pool.query<Insights['byFormat'][number]>(BY_FORMAT, [user.id]),
    pool.query<Insights['byTimeWindow'][number]>(BY_TIME_WINDOW, [user.id]),
    pool.query<Insights['topHashtags'][number]>(TOP_HASHTAGS, [user.id]),
    pool.query<CaptionRow>(CAPTIONS, [user.id]),
  ]);

  const insights: Insights = {
    byFormat: byFormat.rows,
    byTimeWindow: byTimeWindow.rows,
    topHashtags: topHashtags.rows,
    ...analyseCaptions(captions.rows),
    totalLoggedPosts: captions.rows.length,
  };
  return NextResponse.json(insights);
});
