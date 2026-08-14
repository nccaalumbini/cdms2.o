import { pool } from '../../config/database.js';

export const importRepository = {
  async createBatch(connection, { publicId, fileName, storedFileName, fileHash, fileSizeBytes, createdBy }) {
    const [result] = await connection.query(
      `INSERT INTO import_batches (public_id, file_name, stored_file_name, file_hash, file_size_bytes, source_type, status, created_by)
       VALUES (?, ?, ?, ?, ?, 'EXCEL', 'UPLOADED', ?)`,
      [publicId, fileName, storedFileName, fileHash, fileSizeBytes ?? null, createdBy ?? null]
    );
    return result.insertId;
  },

  async findBatchByPublicId(publicId) {
    const [rows] = await pool.query('SELECT * FROM import_batches WHERE public_id = ?', [publicId]);
    return rows[0] ?? null;
  },

  async findBatchById(id) {
    const [rows] = await pool.query('SELECT * FROM import_batches WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async listBatches({ page, pageSize }) {
    const offset = (page - 1) * pageSize;
    const [rows] = await pool.query('SELECT * FROM import_batches ORDER BY created_at DESC LIMIT ? OFFSET ?', [
      pageSize,
      offset,
    ]);
    const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM import_batches');
    return { rows, total: countRows[0].total };
  },

  async updateBatchStatus(batchId, status, extra = {}) {
    const sets = ['status = ?'];
    const params = [status];
    if ('completedAt' in extra) {
      sets.push('completed_at = ?');
      params.push(extra.completedAt);
    }
    params.push(batchId);
    await pool.query(`UPDATE import_batches SET ${sets.join(', ')} WHERE id = ?`, params);
  },

  async updateBatchCounters(batchId, counters) {
    const columnMap = {
      totalRows: 'total_rows',
      validRows: 'valid_rows',
      warningRows: 'warning_rows',
      errorRows: 'error_rows',
      insertedRows: 'inserted_rows',
      updatedRows: 'updated_rows',
      skippedRows: 'skipped_rows',
      duplicateRows: 'duplicate_rows',
    };
    const sets = [];
    const params = [];
    for (const [key, column] of Object.entries(columnMap)) {
      if (key in counters) {
        sets.push(`${column} = ?`);
        params.push(counters[key]);
      }
    }
    if (sets.length === 0) return;
    params.push(batchId);
    await pool.query(`UPDATE import_batches SET ${sets.join(', ')} WHERE id = ?`, params);
  },

  async insertRow(
    connection,
    { importBatchId, rowNo, rawData, normalizedData, status, duplicateStatus, errorMessage, mappedMemberId }
  ) {
    const [result] = await connection.query(
      `INSERT INTO import_rows (import_batch_id, row_no, raw_data, normalized_data, status, duplicate_status, error_message, mapped_member_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        importBatchId,
        rowNo,
        JSON.stringify(rawData),
        normalizedData ? JSON.stringify(normalizedData) : null,
        status,
        duplicateStatus ?? null,
        errorMessage ?? null,
        mappedMemberId ?? null,
      ]
    );
    return result.insertId;
  },

  async insertFieldResolutions(connection, importRowId, resolutions) {
    if (resolutions.length === 0) return;
    const values = resolutions.map((r) => [
      importRowId,
      r.fieldName,
      r.rawValue,
      r.normalizedValue,
      r.resolvedTable,
      r.resolvedId,
      r.resolutionMethod,
      r.confidence,
      r.needsReview ? 1 : 0,
    ]);
    await connection.query(
      `INSERT INTO import_row_field_resolutions
         (import_row_id, field_name, raw_value, normalized_value, resolved_table, resolved_id, resolution_method, confidence, needs_review)
       VALUES ?`,
      [values]
    );
  },

  async listRows(batchId, { page, pageSize, status, duplicateStatus }) {
    const conditions = ['import_batch_id = ?'];
    const params = [batchId];
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (duplicateStatus) {
      conditions.push('duplicate_status = ?');
      params.push(duplicateStatus);
    }
    const where = `WHERE ${conditions.join(' AND ')}`;
    const offset = (page - 1) * pageSize;
    const [rows] = await pool.query(
      `SELECT id, row_no, status, duplicate_status, error_message, mapped_member_id, raw_data, normalized_data, created_at
       FROM import_rows ${where} ORDER BY row_no LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );
    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM import_rows ${where}`, params);
    return { rows, total: countRows[0].total };
  },

  async findRowById(id) {
    const [rows] = await pool.query('SELECT * FROM import_rows WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async listRowsForCommit(batchId) {
    const [rows] = await pool.query(
      `SELECT id, row_no, normalized_data, status, duplicate_status, mapped_member_id
       FROM import_rows WHERE import_batch_id = ? ORDER BY row_no`,
      [batchId]
    );
    return rows;
  },

  async listFieldResolutions(importRowId) {
    const [rows] = await pool.query('SELECT * FROM import_row_field_resolutions WHERE import_row_id = ? ORDER BY id', [
      importRowId,
    ]);
    return rows;
  },

  async listNeedsReview(batchId, { page, pageSize }) {
    const offset = (page - 1) * pageSize;
    const [rows] = await pool.query(
      `SELECT r.id AS resolution_id, r.field_name, r.raw_value, r.normalized_value, r.resolution_method, r.confidence,
              ir.id AS import_row_id, ir.row_no
       FROM import_row_field_resolutions r
       JOIN import_rows ir ON ir.id = r.import_row_id
       WHERE ir.import_batch_id = ? AND r.needs_review = 1
       ORDER BY ir.row_no, r.id
       LIMIT ? OFFSET ?`,
      [batchId, pageSize, offset]
    );
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM import_row_field_resolutions r
       JOIN import_rows ir ON ir.id = r.import_row_id
       WHERE ir.import_batch_id = ? AND r.needs_review = 1`,
      [batchId]
    );
    return { rows, total: countRows[0].total };
  },

  async markRowResult(connection, rowId, { status, mappedMemberId }) {
    await connection.query('UPDATE import_rows SET status = ?, mapped_member_id = ? WHERE id = ?', [
      status,
      mappedMemberId ?? null,
      rowId,
    ]);
  },

  async summarize(batchId) {
    const [rows] = await pool.query(
      `SELECT status, duplicate_status, COUNT(*) AS count
       FROM import_rows WHERE import_batch_id = ? GROUP BY status, duplicate_status`,
      [batchId]
    );
    return rows;
  },
};
