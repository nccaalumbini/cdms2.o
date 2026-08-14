import { pool } from '../../config/database.js';

export const geographyRepository = {
  async listProvinces() {
    const [rows] = await pool.query(
      'SELECT id, code, name_ne, name_en, display_name FROM provinces WHERE status = ? ORDER BY id',
      ['ACTIVE']
    );
    return rows;
  },

  async listDistrictsByProvince(provinceId) {
    const [rows] = await pool.query(
      'SELECT id, province_id, code, name_ne, name_en, display_name FROM districts WHERE province_id = ? AND status = ? ORDER BY name_en',
      [provinceId, 'ACTIVE']
    );
    return rows;
  },

  async listLocalGovernmentsByDistrict(districtId) {
    const [rows] = await pool.query(
      `SELECT id, district_id, local_government_type_id, code, name_ne, name_en, display_name
       FROM local_governments WHERE district_id = ? AND status = ? ORDER BY name_en`,
      [districtId, 'ACTIVE']
    );
    return rows;
  },

  async listWardsByLocalGovernment(localGovernmentId) {
    const [rows] = await pool.query(
      'SELECT id, local_government_id, ward_number, name_ne, name_en FROM wards WHERE local_government_id = ? AND status = ? ORDER BY ward_number',
      [localGovernmentId, 'ACTIVE']
    );
    return rows;
  },

  async findProvinceById(id) {
    const [rows] = await pool.query('SELECT id FROM provinces WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async findDistrictById(id) {
    const [rows] = await pool.query('SELECT id FROM districts WHERE id = ?', [id]);
    return rows[0] ?? null;
  },

  async findLocalGovernmentById(id) {
    const [rows] = await pool.query('SELECT id FROM local_governments WHERE id = ?', [id]);
    return rows[0] ?? null;
  },
};
