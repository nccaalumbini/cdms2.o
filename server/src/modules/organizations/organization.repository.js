import { pool } from '../../config/database.js';

export const organizationRepository = {
  async list() {
    const [rows] = await pool.query(
      `SELECT id, organization_type_id, name_ne, name_en, status
       FROM organizations WHERE status = ? ORDER BY name_en`,
      ['ACTIVE']
    );
    return rows;
  },

  async findByNameEn(nameEn) {
    const [rows] = await pool.query('SELECT id FROM organizations WHERE name_en = ?', [nameEn]);
    return rows[0] ?? null;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, organization_type_id, name_ne, name_en, status FROM organizations WHERE id = ?',
      [id]
    );
    return rows[0] ?? null;
  },

  async create({ organizationTypeId, nameNe, nameEn }) {
    const [result] = await pool.query(
      'INSERT INTO organizations (organization_type_id, name_ne, name_en) VALUES (?, ?, ?)',
      [organizationTypeId ?? null, nameNe ?? null, nameEn]
    );
    return result.insertId;
  },
};
