import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

// node:test runs each file as its own worker; an open MySQL pool keeps that
// worker's event loop alive indefinitely, so the runner force-fails the file
// on an internal timeout even though every assertion above already passed.
after(() => pool.end());

test('GET /api/v1/health returns ok when the database is reachable', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.status, 'ok');
});

test('unknown route returns a 404 in the standard error envelope', async () => {
  const res = await request(app).get('/api/v1/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.ok(res.body.error.requestId);
});
