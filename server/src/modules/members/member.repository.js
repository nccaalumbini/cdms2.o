import { pool } from '../../config/database.js';

const BASE_SELECT = `
  SELECT m.id, m.public_id, m.full_name, m.full_name_ne, m.gender_id, m.primary_phone,
         m.primary_email, m.self_reported_email, m.status_id, m.life_status_id, m.education_level_id,
         m.created_at, m.updated_at
  FROM alumni_members m
`;

export const memberRepository = {
  async list({ page, pageSize, search, provinceId, districtId, localGovernmentId, statusId }) {
    const conditions = ['m.deleted_at IS NULL'];
    const params = [];

    let joinAddress = '';
    if (provinceId || districtId || localGovernmentId) {
      joinAddress = 'JOIN addresses a ON a.member_id = m.id AND a.is_current = 1';
      if (provinceId) {
        conditions.push('a.province_id = ?');
        params.push(provinceId);
      }
      if (districtId) {
        conditions.push('a.district_id = ?');
        params.push(districtId);
      }
      if (localGovernmentId) {
        conditions.push('a.local_government_id = ?');
        params.push(localGovernmentId);
      }
    }

    if (search) {
      conditions.push('(m.full_name LIKE ? OR m.primary_email LIKE ? OR m.primary_phone LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    if (statusId) {
      conditions.push('m.status_id = ?');
      params.push(statusId);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * pageSize;

    const [rows] = await pool.query(
      `${BASE_SELECT} ${joinAddress} ${whereClause} ORDER BY m.full_name LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(DISTINCT m.id) AS total FROM alumni_members m ${joinAddress} ${whereClause}`,
      params
    );

    return { rows, total: countRows[0].total };
  },

  async findByPublicId(publicId) {
    const [rows] = await pool.query(`${BASE_SELECT} WHERE m.public_id = ? AND m.deleted_at IS NULL`, [publicId]);
    return rows[0] ?? null;
  },

  async findById(id) {
    const [rows] = await pool.query(`${BASE_SELECT} WHERE m.id = ? AND m.deleted_at IS NULL`, [id]);
    return rows[0] ?? null;
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT id FROM alumni_members WHERE primary_email = ? AND deleted_at IS NULL', [
      email,
    ]);
    return rows[0] ?? null;
  },

  async create(connection, { publicId, fullName, fullNameNe, genderId, primaryPhone, primaryEmail, statusId }) {
    const [result] = await connection.query(
      `INSERT INTO alumni_members (public_id, full_name, full_name_ne, gender_id, primary_phone, primary_email, status_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [publicId, fullName, fullNameNe ?? null, genderId ?? null, primaryPhone ?? null, primaryEmail ?? null, statusId]
    );
    return result.insertId;
  },

  async update(id, fields) {
    const columns = [];
    const values = [];
    const columnMap = {
      fullName: 'full_name',
      fullNameNe: 'full_name_ne',
      genderId: 'gender_id',
      primaryPhone: 'primary_phone',
      primaryEmail: 'primary_email',
      statusId: 'status_id',
    };

    for (const [key, column] of Object.entries(columnMap)) {
      if (Object.prototype.hasOwnProperty.call(fields, key)) {
        columns.push(`${column} = ?`);
        values.push(fields[key]);
      }
    }

    if (columns.length === 0) return;

    values.push(id);
    await pool.query(`UPDATE alumni_members SET ${columns.join(', ')} WHERE id = ?`, values);
  },

  async softDelete(id) {
    await pool.query('UPDATE alumni_members SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
  },
};
