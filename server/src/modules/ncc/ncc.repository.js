import { pool } from '../../config/database.js';

export const nccRepository = {
  async listBatches() {
    const [rows] = await pool.query(
      `SELECT id, code, name, batch_number, ncc_division_id, description, status
       FROM ncc_batches WHERE status = ? ORDER BY batch_number, name`,
      ['ACTIVE']
    );
    return rows;
  },

  async findBatchByCode(code) {
    const [rows] = await pool.query('SELECT id FROM ncc_batches WHERE code = ?', [code]);
    return rows[0] ?? null;
  },

  async createBatch({ code, name, batchNumber, nccDivisionId, description }) {
    const [result] = await pool.query(
      `INSERT INTO ncc_batches (code, name, batch_number, ncc_division_id, description)
       VALUES (?, ?, ?, ?, ?)`,
      [code, name, batchNumber ?? null, nccDivisionId ?? null, description ?? null]
    );
    return result.insertId;
  },

  async findBatchById(id) {
    const [rows] = await pool.query(
      `SELECT id, code, name, batch_number, ncc_division_id, description, status
       FROM ncc_batches WHERE id = ?`,
      [id]
    );
    return rows[0] ?? null;
  },

  async findProfileByMemberId(memberId) {
    const [rows] = await pool.query(
      `SELECT id, member_id, service_number, batch_id, division_id, training_year_bs,
              training_year_raw, training_school_id, passed_out_location, rank_id,
              created_at, updated_at
       FROM ncc_profiles WHERE member_id = ?`,
      [memberId]
    );
    return rows[0] ?? null;
  },

  async upsertProfile(memberId, fields) {
    const {
      serviceNumber,
      batchId,
      divisionId,
      trainingYearBs,
      trainingYearRaw,
      trainingSchoolId,
      passedOutLocation,
      rankId,
    } = fields;

    await pool.query(
      `INSERT INTO ncc_profiles
         (member_id, service_number, batch_id, division_id, training_year_bs, training_year_raw,
          training_school_id, passed_out_location, rank_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         service_number = VALUES(service_number),
         batch_id = VALUES(batch_id),
         division_id = VALUES(division_id),
         training_year_bs = VALUES(training_year_bs),
         training_year_raw = VALUES(training_year_raw),
         training_school_id = VALUES(training_school_id),
         passed_out_location = VALUES(passed_out_location),
         rank_id = VALUES(rank_id)`,
      [
        memberId,
        serviceNumber ?? null,
        batchId ?? null,
        divisionId ?? null,
        trainingYearBs ?? null,
        trainingYearRaw ?? null,
        trainingSchoolId ?? null,
        passedOutLocation ?? null,
        rankId ?? null,
      ]
    );
  },
};
