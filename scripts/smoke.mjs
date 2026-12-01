import assert from 'node:assert/strict';

const base = process.env.API_BASE_URL ?? 'http://localhost:3000';
const email = `smoke-${crypto.randomUUID()}@example.test`;
let id;

async function call(path, method = 'GET', body) {
  const response = await fetch(new URL(path, base), {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json() };
}

try {
  const created = await call('/api/users', 'POST', { name: 'Smoke User', email });
  assert.equal(created.status, 201);
  assert.equal(created.data.role, 'USER');
  id = created.data.id;

  assert.equal((await call('/api/users')).status, 200);
  assert.equal((await call(`/api/users?id=${id}`)).data.email, email);
  assert.equal((await call('/api/users', 'POST', { name: 'Duplicate', email })).status, 409);
  assert.equal((await call('/api/users', 'POST', { name: '', email })).status, 400);
  assert.equal((await call('/api/users?id=invalid')).status, 400);

  const updated = await call(`/api/users/${id}`, 'PATCH', { name: 'Updated User' });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.name, 'Updated User');
  assert.equal((await call(`/api/users/${id}`, 'PATCH', { role: 'ADMIN' })).status, 400);

  assert.equal((await call(`/api/users/${id}`, 'DELETE')).status, 200);
  id = undefined;
  assert.equal((await call(`/api/users?id=${created.data.id}`)).status, 404);
  assert.equal((await call(`/api/users/${created.data.id}`, 'DELETE')).status, 404);
  console.log('User API smoke checks passed');
} finally {
  if (id !== undefined) await call(`/api/users/${id}`, 'DELETE');
}
