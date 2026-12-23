import { NextResponse } from 'next/server';
import { jsonError, readBody, withUser } from '@/lib/api-server';
import { getPool } from '@/lib/db';
import { POST_COLUMNS, isCount, parseId } from '@/lib/posts-query';
import type { Post } from '@/lib/types';

type Ctx = { params: Promise<{ id: string }> };

export const PUT = withUser<Ctx>('Could not update results', async (req, user, { params }) => {
  const id = parseId((await params).id);
  if (!id) return jsonError('Post not found', 404);

  const { likes = 0, comments = 0, reach = 0 } = await readBody(req);
  if (!isCount(likes) || !isCount(comments) || !isCount(reach)) {
    return jsonError('likes, comments and reach must be whole numbers', 400);
  }

  const { rows } = await getPool().query<Post>(
    `UPDATE posts
     SET likes = $1, comments = $2, reach = $3, results_logged = TRUE
     WHERE id = $4 AND user_id = $5
     RETURNING ${POST_COLUMNS}`,
    [likes, comments, reach, id, user.id]
  );
  return rows[0] ? NextResponse.json(rows[0]) : jsonError('Post not found', 404);
});
