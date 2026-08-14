import { pool } from '../../config/database.js';

export const addressRepository = {
  async listForMember(memberId) {
    const [rows] = await pool.query(
      `SELECT id, member_id, address_type, province_id, district_id, local_government_id, ward_id, tole,
              is_current, valid_from, valid_to, created_at, updated_at
       FROM addresses WHERE member_id = ? ORDER BY address_type, is_current DESC, created_at DESC`,
      [memberId]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM addresses WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async create(memberId, fields) {
    const { addressType, provinceId, districtId, localGovernmentId, wardId, tole, isCurrent, validFrom, validTo } =
      fields;
    const [result] = await pool.query(
      `INSERT INTO addresses (member_id, address_type, province_id, district_id, local_government_id, ward_id, tole, is_current, valid_from, valid_to)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        memberId,
        addressType,
        provinceId ?? null,
        districtId ?? null,
        localGovernmentId ?? null,
        wardId ?? null,
        tole ?? null,
        isCurrent ?? true,
        validFrom ?? null,
        validTo ?? null,
      ]
    );
    return result.insertId;
  },

  async update(id, fields) {
    const columnMap = {
      provinceId: 'province_id',
      districtId: 'district_id',
      localGovernmentId: 'local_government_id',
      wardId: 'ward_id',
      tole: 'tole',
      isCurrent: 'is_current',
      validFrom: 'valid_from',
      validTo: 'valid_to',
    };
    const columns = [];
    const values = [];
    for (const [key, column] of Object.entries(columnMap)) {
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        columns.push(`${column} = ?`);
        values.push(fields[key]);
      }
    }
    if (columns.length === 0) return;
    values.push(id);
    await pool.query(`UPDATE addresses SET ${columns.join(', ')} WHERE id = ?`, values);
  },

  async remove(id) {
    await pool.query('DELETE FROM addresses WHERE id = ?', [id]);
  },
};
