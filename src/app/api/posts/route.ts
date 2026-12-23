import { NextResponse } from 'next/server';
import { jsonError, readBody, withUser } from '@/lib/api-server';
import { getPool } from '@/lib/db';
import { POST_COLUMNS, isWallClockTime } from '@/lib/posts-query';
import { POST_FORMATS, type Post, type PostFormat } from '@/lib/types';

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
