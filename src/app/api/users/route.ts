import { getPool } from '@/lib/db';
import { columns, databaseError, parseId, readJson, validateUserBody } from '@/lib/users';

// TODO(auth): Add authentication and authorization before exposing these APIs publicly.
export async function POST(request: Request) {
  const fields = validateUserBody(await readJson(request), false);
  if (!fields) return Response.json({ error: 'Valid name and email are required' }, { status: 400 });
  try {
    const result = await getPool().query(
      `INSERT INTO public."USER_ROLE" (name, email) VALUES ($1, $2) RETURNING ${columns}`,
      [fields.name, fields.email],
    );
    return Response.json(result.rows[0], { status: 201 });
  } catch (error) {
    return databaseError(error);
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const idParam = url.searchParams.get('id');
  const id = idParam === null ? null : parseId(idParam);
  if (idParam !== null && id === null) return Response.json({ error: 'Invalid id' }, { status: 400 });
  try {
    if (id !== null) {
      const result = await getPool().query(
        `SELECT ${columns} FROM public."USER_ROLE" WHERE id = $1`, [id],
      );
      if (!result.rowCount) return Response.json({ error: 'User not found' }, { status: 404 });
      return Response.json(result.rows[0], { status: 200 });
    }
    const result = await getPool().query(`SELECT ${columns} FROM public."USER_ROLE" ORDER BY id`);
    return Response.json(result.rows, { status: 200 });
  } catch (error) {
    return databaseError(error);
  }
}
