import { NextResponse } from 'next/server';
import { jsonError, readBody, withUser } from '@/lib/auth';
import { POST_COLUMNS, getPool } from '@/lib/db';
import { POST_FORMATS, type Post, type PostFormat } from '@/lib/types';

/** Accepts what <input type="datetime-local"> sends: "2026-12-20T18:30", seconds optional. */
function isWallClockTime(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value)) {
    return false;
  }
  // Date rolls 31 Feb over to 3 March, so check that it comes back unchanged.
  const date = new Date(`${value}Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const GET = withUser('Could not fetch posts', async (_req, user) => {
  const { rows } = await getPool().query<Post>(
    `SELECT ${POST_COLUMNS} FROM posts WHERE user_id = $1 ORDER BY posted_at DESC, id DESC`,
    [user.id]
  );
  return NextResponse.json(rows);
});

export const POST = withUser('Could not create post', async (req, user) => {
  const {
    format,
    caption_text: caption = '',
    hashtags = [],
    posted_at: postedAt,
  } = await readBody(req);

  if (!POST_FORMATS.includes(format as PostFormat)) {
    return jsonError('format must be reel, carousel or single', 400);
  }
  if (!isWallClockTime(postedAt)) return jsonError('posted_at must be a valid date and time', 400);
  if (typeof caption !== 'string') return jsonError('caption_text must be text', 400);
  if (!Array.isArray(hashtags) || !hashtags.every((tag) => typeof tag === 'string')) {
    return jsonError('hashtags must be a list of text', 400);
  }

  const { rows } = await getPool().query<Post>(
    `INSERT INTO posts (user_id, format, caption_text, hashtags, posted_at)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${POST_COLUMNS}`,
    [user.id, format, caption, hashtags, postedAt]
  );
  return NextResponse.json(rows[0], { status: 201 });
});
