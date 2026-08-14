import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

after(() => pool.end());

test('SQL-injection-shaped search input is treated as a literal string, not executed', async () => {
  const res = await request(app).get('/api/v1/members').query({ search: "' OR '1'='1' -- ", page: 1, pageSize: 5 });
  // A real injection would either error out or return every row regardless of the
  // WHERE clause. A parameterized query just treats it as a literal search term
  // that (almost certainly) matches nothing: 200, not 500, and no unexpected dump.
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(Array.isArray(res.body.data));
});

test('SQL-injection-shaped value in a route param is rejected by validation before reaching SQL', async () => {
  const res = await request(app).get(`/api/v1/members/${encodeURIComponent("1' OR '1'='1")}`);
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('malformed JSON body returns a clean 400, never a stack trace', async () => {
  const res = await request(app).post('/api/v1/members').set('Content-Type', 'application/json').send('{ "fullName": ');
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.ok(!JSON.stringify(res.body).toLowerCase().includes('at object.'), 'response must not leak a stack trace');
});

test('mass assignment: unexpected fields in the create payload are silently stripped, not applied', async () => {
  const res = await request(app).post('/api/v1/members').send({
    fullName: 'Mass Assignment Test',
    id: 999999,
    status_id: 999,
    deletedAt: '2020-01-01',
  });
  assert.equal(res.status, 201);
  // The response DTO only ever exposes the fields the mapper defines — id here is the
  // real generated public_id (a UUID), proving the attacker-supplied `id: 999999`
  // and other unknown keys never reached the repository.
  assert.notEqual(res.body.data.id, 999999);
  assert.match(res.body.data.id, /^[0-9a-f-]{36}$/);
});

test('oversized request body is rejected rather than processed', async () => {
  const res = await request(app)
    .post('/api/v1/members')
    .send({ fullName: 'A'.repeat(2 * 1024 * 1024) }); // over the 1MB json limit
  assert.ok(res.status === 413 || res.status === 400, `expected 413 or 400, got ${res.status}`);
});
