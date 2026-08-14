import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

after(() => pool.end());

test('GET /api/v1/life-statuses returns the 5 seeded statuses', async () => {
  const res = await request(app).get('/api/v1/life-statuses');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 5);
  assert.ok(res.body.data.some((s) => s.code === 'STUDYING'));
});

test('GET /api/v1/education-levels returns levels ordered by level_order', async () => {
  const res = await request(app).get('/api/v1/education-levels');
  assert.equal(res.status, 200);
  const orders = res.body.data.map((e) => e.level_order);
  assert.deepEqual(
    orders,
    [...orders].sort((a, b) => a - b)
  );
});

test('GET /api/v1/association-levels returns the 7 seeded levels', async () => {
  const res = await request(app).get('/api/v1/association-levels');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 7);
});

test('GET /api/v1/activity-barrier-reasons returns the 5 seeded reasons', async () => {
  const res = await request(app).get('/api/v1/activity-barrier-reasons');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 5);
});

test('GET /api/v1/future-plan-options returns the 6 seeded options', async () => {
  const res = await request(app).get('/api/v1/future-plan-options');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 6);
});

test('GET /api/v1/training-impact-options returns the 8 seeded options', async () => {
  const res = await request(app).get('/api/v1/training-impact-options');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 8);
});
