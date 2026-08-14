import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

after(() => pool.end());

function uniqueEmail() {
  return `test.${randomUUID()}@example.test`;
}

test('POST /api/v1/members rejects a payload missing the required fullName', async () => {
  const res = await request(app).post('/api/v1/members').send({ primaryEmail: uniqueEmail() });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.ok(res.body.error.details.fieldErrors.fullName);
});

test('member create -> get -> update -> soft delete -> 404 lifecycle', async () => {
  const email = uniqueEmail();

  const created = await request(app).post('/api/v1/members').send({
    fullName: 'Test Member',
    primaryEmail: email,
    primaryPhone: '9800000001',
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.fullName, 'Test Member');
  const publicId = created.body.data.id;
  assert.match(publicId, /^[0-9a-f-]{36}$/);

  const fetched = await request(app).get(`/api/v1/members/${publicId}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.primaryEmail, email);

  const updated = await request(app).patch(`/api/v1/members/${publicId}`).send({ fullName: 'Updated Name' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.fullName, 'Updated Name');

  const deleted = await request(app).delete(`/api/v1/members/${publicId}`);
  assert.equal(deleted.status, 204);

  const afterDelete = await request(app).get(`/api/v1/members/${publicId}`);
  assert.equal(afterDelete.status, 404);
});

test('POST /api/v1/members rejects a duplicate email with 409 CONFLICT', async () => {
  const email = uniqueEmail();
  const first = await request(app).post('/api/v1/members').send({ fullName: 'First Person', primaryEmail: email });
  assert.equal(first.status, 201);

  const second = await request(app).post('/api/v1/members').send({ fullName: 'Second Person', primaryEmail: email });
  assert.equal(second.status, 409);
  assert.equal(second.body.error.code, 'CONFLICT');
});

test('GET /api/v1/members/:publicId returns 404 for a well-formed but unknown UUID', async () => {
  const res = await request(app).get('/api/v1/members/00000000-0000-0000-0000-000000000000');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('GET /api/v1/members/:publicId rejects a malformed id before it ever reaches SQL', async () => {
  const res = await request(app).get('/api/v1/members/not-a-uuid');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('GET /api/v1/members supports pagination and returns meta', async () => {
  const res = await request(app).get('/api/v1/members').query({ page: 1, pageSize: 5 });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(Array.isArray(res.body.data));
  assert.ok(res.body.data.length <= 5);
  assert.equal(res.body.meta.page, 1);
  assert.equal(res.body.meta.pageSize, 5);
  assert.ok(typeof res.body.meta.total === 'number');
});
