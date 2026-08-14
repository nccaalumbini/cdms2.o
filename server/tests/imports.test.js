import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/config/database.js';
import { buildTestWorkbook, baseRow } from './helpers/build-test-workbook.js';

after(() => pool.end());

let uniqueCounter = 0;
function uniquePhone() {
  uniqueCounter += 1;
  return Number(`98${String(Date.now()).slice(-8)}${uniqueCounter}`);
}
function uniqueServiceNumber() {
  uniqueCounter += 1;
  return `${Date.now()}${uniqueCounter}`;
}

async function upload(buffer, filename = 'test.xlsx') {
  return request(app).post('/api/v1/imports').attach('file', buffer, filename);
}

async function uploadAndWait(rows) {
  const buffer = await buildTestWorkbook(rows);
  const res = await upload(buffer);
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body.data;
}

async function getRowByNo(batchPublicId, rowNo) {
  const [rows] = await pool.query(
    `SELECT ir.* FROM import_rows ir JOIN import_batches ib ON ib.id = ir.import_batch_id
     WHERE ib.public_id = ? AND ir.row_no = ?`,
    [batchPublicId, rowNo]
  );
  return rows[0];
}

async function getResolutions(importRowId) {
  const [rows] = await pool.query('SELECT * FROM import_row_field_resolutions WHERE import_row_id = ?', [importRowId]);
  return rows;
}

// --- Upload security -------------------------------------------------------------------

test('upload rejects a file with a non-.xlsx extension', async () => {
  const res = await upload(Buffer.from('not a workbook'), 'malicious.exe');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});

test('upload rejects a .xlsx-named file that does not have a real XLSX/ZIP signature', async () => {
  const res = await upload(Buffer.from('this is plain text, not a zip'), 'fake.xlsx');
  assert.equal(res.status, 400);
});

// --- Parsing / mapping / normalization --------------------------------------------------

test('successful upload parses all rows and reaches READY_FOR_REVIEW', async () => {
  const batch = await uploadAndWait([baseRow()]);
  assert.equal(batch.status, 'READY_FOR_REVIEW');
  assert.equal(batch.totalRows, 1);
});

test('gender "Option 8" resolves to no gender and an INVALID field resolution, not a guess', async () => {
  const batch = await uploadAndWait([baseRow({ 3: 'Option 8' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.member.genderId, null);
  const resolutions = await getResolutions(row.id);
  const genderRes = resolutions.find((r) => r.field_name === 'gender');
  assert.equal(genderRes.resolution_method, 'INVALID');
  assert.equal(genderRes.needs_review, 1);
});

test('district "Lalitpur" resolves directly against the seeded districts table', async () => {
  const batch = await uploadAndWait([baseRow()]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.ok(normalized.addresses.PERMANENT.districtId, 'district should resolve to a real id');
});

test('local level "Lalitpur" and ward 4 resolve against the seeded 753-local-government dataset, scoped to the district', async () => {
  const batch = await uploadAndWait([baseRow({ 6: 'Lalitpur', 7: 4 })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.ok(normalized.addresses.PERMANENT.localGovernmentId, 'local level should resolve to a real id');
  assert.ok(normalized.addresses.PERMANENT.wardId, 'ward should resolve to a real id');
});

test('an unknown local level name is left UNRESOLVED / NEEDS_REVIEW, never guessed', async () => {
  const batch = await uploadAndWait([baseRow({ 6: 'Not A Real Local Level', 7: 4 })]);
  const row = await getRowByNo(batch.id, 1);
  assert.equal(row.status, 'NEEDS_REVIEW');
  const resolutions = await getResolutions(row.id);
  const llRes = resolutions.find((r) => r.field_name === 'permanentLocalGovernment');
  assert.equal(llRes.resolution_method, 'UNRESOLVED');
  assert.equal(llRes.confidence, 'UNKNOWN');
});

test('both email columns are preserved into distinct fields without overwriting each other', async () => {
  const batch = await uploadAndWait([baseRow({ 15: 'typed-value@example.com', 47: 'auto-value@example.com' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.member.primaryEmail, 'auto-value@example.com');
  assert.equal(normalized.member.selfReportedEmail, 'typed-value@example.com');
});

test('batch column is normalized but always preserved raw, even when unresolved', async () => {
  const batch = await uploadAndWait([baseRow({ 17: '51th batch' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.nccProfile.batchRaw, '51th batch');
  // No ncc_batches are seeded, so resolution must never be invented.
  assert.equal(normalized.nccProfile.batchId, null);
});

test('training year is extracted to a B.S. integer while the raw text is preserved', async () => {
  const batch = await uploadAndWait([baseRow({ 19: '2082/03/09' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.nccProfile.trainingYearBs, 2082);
  assert.equal(normalized.nccProfile.trainingYearRaw, '2082/03/09');
});

test('rank "Cadet" resolves against the seeded ncc_ranks table', async () => {
  const batch = await uploadAndWait([baseRow({ 22: 'Cadet' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.ok(normalized.nccProfile.rankId, 'rank should resolve to a real id');
});

test('skills bundle with internal commas is matched as whole phrases, never comma-split', async () => {
  const batch = await uploadAndWait([
    baseRow({ 31: 'खेलकुद (फुटबल, भलिबल, क्रिकेट, लगायत अन्य), नाम:, आई.टी., प्रोग्रामिङ, कोडिङ्, वेब डिजाईन' }),
  ]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  // Exactly 2 skills matched (SPORTS_GENERAL + IT_PROGRAMMING_WEB), not shattered into
  // fragments by the many internal commas in those two option labels.
  assert.equal(normalized.skillIds.length, 2);
});

test('future plan options and training impact options resolve from their checkbox groups', async () => {
  const batch = await uploadAndWait([
    baseRow({ 45: 'नेपालमै रोजगारी, विदेश जान्छु', 48: 'समय व्यवस्थापन, माथिका सबै' }),
  ]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.futurePlanOptionIds.length, 2);
  assert.equal(normalized.trainingImpactOptionIds.length, 2);
});

test('NCCAA membership status resolves to the MEMBER code', async () => {
  const batch = await uploadAndWait([baseRow({ 26: 'छु' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.association.membershipStatus, 'MEMBER');
});

test('activity barrier reasons resolve without splitting the wrong way', async () => {
  const batch = await uploadAndWait([baseRow({ 35: 'अवसर नपाएर, पढाईमा व्यस्त भएर, ज्ञान नभएर' })]);
  const row = await getRowByNo(batch.id, 1);
  const normalized = typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
  assert.equal(normalized.activityBarrierIds.length, 3);
});

test('raw_data preserves the original cell values exactly, including the suggestions column', async () => {
  const batch = await uploadAndWait([baseRow({ 46: 'This is a raw suggestion, with a comma.' })]);
  const row = await getRowByNo(batch.id, 1);
  const rawData = typeof row.raw_data === 'string' ? JSON.parse(row.raw_data) : row.raw_data;
  assert.equal(rawData['46'], 'This is a raw suggestion, with a comma.');
  const resolutions = await getResolutions(row.id);
  const suggestionRes = resolutions.find((r) => r.field_name === 'suggestions');
  assert.ok(suggestionRes, 'suggestions must produce a field-resolution row, never be silently dropped');
  assert.equal(suggestionRes.raw_value, 'This is a raw suggestion, with a comma.');
});

// --- Duplicate detection -----------------------------------------------------------------

test('duplicate detection: second row with the same auto-captured email is EXACT_DUPLICATE', async () => {
  const sharedEmail = `shared.${Date.now()}@example.com`;
  const batch = await uploadAndWait([
    baseRow({ 2: 'Person A', 14: uniquePhone(), 16: uniqueServiceNumber(), 47: sharedEmail }),
    baseRow({ 2: 'Person A Again', 14: uniquePhone(), 16: uniqueServiceNumber(), 47: sharedEmail }),
  ]);
  const row1 = await getRowByNo(batch.id, 1);
  const row2 = await getRowByNo(batch.id, 2);
  assert.equal(row1.duplicate_status, 'NEW');
  assert.equal(row2.duplicate_status, 'EXACT_DUPLICATE');
  assert.equal(row2.status, 'DUPLICATE');
});

test('a row missing the required full name is classified INVALID and never committed', async () => {
  const batch = await uploadAndWait([
    baseRow({ 2: null }),
    baseRow({ 2: 'Valid Person', 14: uniquePhone(), 16: uniqueServiceNumber(), 47: `valid.${Date.now()}@example.com` }),
  ]);
  const row1 = await getRowByNo(batch.id, 1);
  assert.equal(row1.status, 'ERROR');
  assert.equal(row1.duplicate_status, 'INVALID');

  const commit = await request(app).post(`/api/v1/imports/${batch.id}/commit`);
  assert.equal(commit.status, 200);
  assert.equal(commit.body.data.inserted, 1);
  assert.equal(commit.body.data.skipped, 1);

  const [members] = await pool.query('SELECT id FROM alumni_members WHERE full_name IS NULL');
  assert.equal(members.length, 0, 'an invalid row must never create a partial member record');
});

// --- Preview / cancel / commit lifecycle -------------------------------------------------

test('preview endpoint paginates and reports batch metadata', async () => {
  const batch = await uploadAndWait([
    baseRow(),
    baseRow({ 2: 'Second Person', 47: `second.${Date.now()}@example.com` }),
  ]);
  const res = await request(app).get(`/api/v1/imports/${batch.id}/preview`).query({ page: 1, pageSize: 1 });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.length, 1);
  assert.equal(res.body.meta.total, 2);
  assert.equal(res.body.meta.batch.id, batch.id);
});

test('cancel transitions a READY_FOR_REVIEW batch to CANCELLED and blocks further commit', async () => {
  const batch = await uploadAndWait([baseRow()]);
  const cancelled = await request(app).post(`/api/v1/imports/${batch.id}/cancel`);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.data.status, 'CANCELLED');

  const commit = await request(app).post(`/api/v1/imports/${batch.id}/commit`);
  assert.equal(commit.status, 409);
  assert.equal(commit.body.error.code, 'CONFLICT');
});

test('commit is idempotent-safe: a second commit on an already-COMPLETED batch is rejected', async () => {
  const batch = await uploadAndWait([
    baseRow({ 14: uniquePhone(), 16: uniqueServiceNumber(), 47: `once.${Date.now()}@example.com` }),
  ]);
  const first = await request(app).post(`/api/v1/imports/${batch.id}/commit`);
  assert.equal(first.status, 200);

  const second = await request(app).post(`/api/v1/imports/${batch.id}/commit`);
  assert.equal(second.status, 409);
});

test('successful commit creates a full domain record from one row', async () => {
  const email = `full.${Date.now()}@example.com`;
  const batch = await uploadAndWait([
    baseRow({ 2: 'Full Record Person', 14: uniquePhone(), 16: uniqueServiceNumber(), 47: email }),
  ]);
  const commit = await request(app).post(`/api/v1/imports/${batch.id}/commit`);
  assert.equal(commit.status, 200);
  assert.equal(commit.body.data.inserted, 1);

  const [members] = await pool.query('SELECT * FROM alumni_members WHERE primary_email = ?', [email]);
  assert.equal(members.length, 1);
  assert.equal(members[0].full_name, 'Full Record Person');

  const [ncc] = await pool.query('SELECT * FROM ncc_profiles WHERE member_id = ?', [members[0].id]);
  assert.equal(ncc.length, 1);
  assert.equal(ncc[0].batch_raw, '51');
});
