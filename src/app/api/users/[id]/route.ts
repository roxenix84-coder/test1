import { getPool } from '@/lib/db';
import { columns, databaseError, parseId, readJson, validateUserBody } from '@/lib/users';

type Context = { params: Promise<{ id: string }> };

// TODO(auth): Restrict user updates and deletes to authorized admins.
export async function PATCH(request: Request, context: Context) {
  const id = parseId((await context.params).id);
  if (id === null) return Response.json({ error: 'Invalid id' }, { status: 400 });
  const fields = validateUserBody(await readJson(request), true);
  if (!fields) return Response.json({ error: 'Supply a valid name or email' }, { status: 400 });
  try {
    const result = await getPool().query(
      `UPDATE public."USER_ROLE"
       SET name = COALESCE($1, name), email = COALESCE($2, email), updated_at = NOW()
       WHERE id = $3 RETURNING ${columns}`,
      [fields.name ?? null, fields.email ?? null, id],
    );
    if (!result.rowCount) return Response.json({ error: 'User not found' }, { status: 404 });
    return Response.json(result.rows[0], { status: 200 });
  } catch (error) {
    return databaseError(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  const id = parseId((await context.params).id);
  if (id === null) return Response.json({ error: 'Invalid id' }, { status: 400 });
  try {
    const result = await getPool().query(
      `DELETE FROM public."USER_ROLE" WHERE id = $1 RETURNING ${columns}`, [id],
    );
    if (!result.rowCount) return Response.json({ error: 'User not found' }, { status: 404 });
    return Response.json(result.rows[0], { status: 200 });
  } catch (error) {
    return databaseError(error);
  }
}
