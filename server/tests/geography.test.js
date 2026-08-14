import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

after(() => pool.end());

test('GET /api/v1/provinces returns all 7 seeded provinces', async () => {
  const res = await request(app).get('/api/v1/provinces');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 7);
});

test('GET /api/v1/provinces/:id/districts returns districts for a valid province', async () => {
  const res = await request(app).get('/api/v1/provinces/3/districts');
  assert.equal(res.status, 200);
  assert.ok(res.body.data.length > 0);
  assert.ok(res.body.data.every((d) => d.province_id === 3));
});

test('GET /api/v1/provinces/:id/districts returns 404 for a province that does not exist', async () => {
  const res = await request(app).get('/api/v1/provinces/999/districts');
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, 'NOT_FOUND');
});

test('GET /api/v1/districts/:id/local-governments returns 404 for a district that does not exist', async () => {
  const res = await request(app).get('/api/v1/districts/9999/local-governments');
  assert.equal(res.status, 404);
});

test('composite FK rejects a district paired with the wrong province directly at the DB layer', async () => {
  // District 1 (Bhojpur) belongs to province 1 (Koshi), never province 3 (Bagmati).
  // There is no address-create API yet (see docs), so this exercises the constraint
  // that docs/database/schema.md claims exists directly against the schema, via the
  // same pool the application uses, rather than asserting something untestable.
  const created = await request(app).post('/api/v1/members').send({ fullName: 'FK Test Member' });
  assert.equal(created.status, 201);

  const [memberRows] = await pool.query('SELECT id FROM alumni_members WHERE public_id = ?', [created.body.data.id]);
  const memberId = memberRows[0].id;

  await assert.rejects(
    () =>
      pool.query(
        `INSERT INTO addresses (member_id, address_type, province_id, district_id)
         VALUES (?, 'PERMANENT', 3, 1)`,
        [memberId]
      ),
    /foreign key constraint fails/i
  );
});
