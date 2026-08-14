import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';

after(() => pool.end());

async function createMember() {
  const res = await request(app)
    .post('/api/v1/members')
    .send({ fullName: 'Address Test Member', primaryEmail: `addr.${randomUUID()}@example.test` });
  return res.body.data.id;
}

test('member address CRUD: create, list, update, delete', async () => {
  const publicId = await createMember();

  const empty = await request(app).get(`/api/v1/members/${publicId}/addresses`);
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body.data, []);

  const created = await request(app)
    .post(`/api/v1/members/${publicId}/addresses`)
    .send({ addressType: 'PERMANENT', provinceId: 3, districtId: 29, tole: 'Jawalakhel' });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.addressType, 'PERMANENT');
  const addressId = created.body.data.id;

  const listed = await request(app).get(`/api/v1/members/${publicId}/addresses`);
  assert.equal(listed.body.data.length, 1);

  const updated = await request(app)
    .patch(`/api/v1/members/${publicId}/addresses/${addressId}`)
    .send({ tole: 'New Baneshwor' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.tole, 'New Baneshwor');

  const deleted = await request(app).delete(`/api/v1/members/${publicId}/addresses/${addressId}`);
  assert.equal(deleted.status, 204);

  const listedAfter = await request(app).get(`/api/v1/members/${publicId}/addresses`);
  assert.deepEqual(listedAfter.body.data, []);
});

test('address create rejects an invalid addressType', async () => {
  const publicId = await createMember();
  const res = await request(app)
    .post(`/api/v1/members/${publicId}/addresses`)
    .send({ addressType: 'HOME', provinceId: 3 });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('address create enforces the province/district composite foreign key', async () => {
  const publicId = await createMember();
  // District 1 (Bhojpur) belongs to province 1 (Koshi), never province 3 (Bagmati).
  const res = await request(app)
    .post(`/api/v1/members/${publicId}/addresses`)
    .send({ addressType: 'PERMANENT', provinceId: 3, districtId: 1 });
  assert.equal(res.status, 500);
});

test('address routes 404 for an unknown member', async () => {
  const res = await request(app).get(`/api/v1/members/${randomUUID()}/addresses`);
  assert.equal(res.status, 404);
});
