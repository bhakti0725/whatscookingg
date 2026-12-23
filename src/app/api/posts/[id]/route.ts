import { NextResponse } from 'next/server';
import { jsonError, withUser } from '@/lib/api-server';
import { getPool } from '@/lib/db';
import { parseId } from '@/lib/posts-query';

type Ctx = { params: Promise<{ id: string }> };

export const DELETE = withUser<Ctx>('Could not delete post', async (_req, user, { params }) => {
  const id = parseId((await params).id);
  if (!id) return jsonError('Post not found', 404);

  const { rowCount } = await getPool().query('DELETE FROM posts WHERE id = $1 AND user_id = $2', [
    id,
    user.id,
  ]);
  return rowCount ? NextResponse.json({ deleted: true }) : jsonError('Post not found', 404);
});
