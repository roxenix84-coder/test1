export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
};

export const columns = 'id, name, email, role, created_at, updated_at';

export function parseId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

type Fields = { name?: string; email?: string };

export function validateUserBody(value: unknown, partial: boolean): Fields | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const keys = Object.keys(body);
  if (!keys.length || keys.some((key) => key !== 'name' && key !== 'email')) return null;
  if (!partial && (!keys.includes('name') || !keys.includes('email'))) return null;

  const fields: Fields = {};
  if ('name' in body) {
    if (typeof body.name !== 'string') return null;
    const name = body.name.trim();
    if (!name || name.length > 120) return null;
    fields.name = name;
  }
  if ('email' in body) {
    if (typeof body.email !== 'string') return null;
    const email = body.email.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    fields.email = email;
  }
  return fields;
}

export function databaseError(error: unknown): Response {
  if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
    return Response.json({ error: 'Email already exists' }, { status: 409 });
  }
  console.error('Database operation failed', error);
  return Response.json({ error: 'Internal server error' }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
