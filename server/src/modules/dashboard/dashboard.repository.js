import { pool } from '../../config/database.js';

// Every query here does its own GROUP BY / COUNT in SQL. None of it loads raw
// member rows into Node to aggregate — see docs/architecture/overview.md.
export const dashboardRepository = {
  async getOverview() {
    const [[totalRow]] = await pool.query('SELECT COUNT(*) AS total FROM alumni_members WHERE deleted_at IS NULL');
    const [statusRows] = await pool.query(
      `SELECT ms.code AS status, COUNT(*) AS count
       FROM alumni_members m
       JOIN member_statuses ms ON ms.id = m.status_id
       WHERE m.deleted_at IS NULL
       GROUP BY ms.code
       ORDER BY count DESC`
    );
    return { totalMembers: totalRow.total, byStatus: statusRows };
  },

  async getGeographyDistribution() {
    const [provinceRows] = await pool.query(
      `SELECT p.id, p.name_en, COUNT(DISTINCT a.member_id) AS count
       FROM addresses a
       JOIN provinces p ON p.id = a.province_id
       JOIN alumni_members m ON m.id = a.member_id AND m.deleted_at IS NULL
       WHERE a.is_current = 1 AND a.address_type = 'PERMANENT'
       GROUP BY p.id, p.name_en
       ORDER BY count DESC`
    );
    const [districtRows] = await pool.query(
      `SELECT d.id, d.name_en, COUNT(DISTINCT a.member_id) AS count
       FROM addresses a
       JOIN districts d ON d.id = a.district_id
       JOIN alumni_members m ON m.id = a.member_id AND m.deleted_at IS NULL
       WHERE a.is_current = 1 AND a.address_type = 'PERMANENT'
       GROUP BY d.id, d.name_en
       ORDER BY count DESC
       LIMIT 20`
    );
    return { byProvince: provinceRows, topDistricts: districtRows };
  },

  async getNccDistribution() {
    const [batchRows] = await pool.query(
      `SELECT b.id, b.name, COUNT(*) AS count
       FROM ncc_profiles np
       JOIN ncc_batches b ON b.id = np.batch_id
       JOIN alumni_members m ON m.id = np.member_id AND m.deleted_at IS NULL
       GROUP BY b.id, b.name
       ORDER BY count DESC`
    );
    const [rankRows] = await pool.query(
      `SELECT r.id, r.name_en, r.rank_order, COUNT(*) AS count
       FROM ncc_profiles np
       JOIN ncc_ranks r ON r.id = np.rank_id
       JOIN alumni_members m ON m.id = np.member_id AND m.deleted_at IS NULL
       GROUP BY r.id, r.name_en, r.rank_order
       ORDER BY r.rank_order`
    );
    const [divisionRows] = await pool.query(
      `SELECT dv.id, dv.name_en, COUNT(*) AS count
       FROM ncc_profiles np
       JOIN ncc_divisions dv ON dv.id = np.division_id
       JOIN alumni_members m ON m.id = np.member_id AND m.deleted_at IS NULL
       GROUP BY dv.id, dv.name_en
       ORDER BY count DESC`
    );
    return { byBatch: batchRows, byRank: rankRows, byDivision: divisionRows };
  },

  async getDemographics() {
    const [genderRows] = await pool.query(
      `SELECT g.name_en, COUNT(*) AS count
       FROM alumni_members m
       JOIN genders g ON g.id = m.gender_id
       WHERE m.deleted_at IS NULL
       GROUP BY g.name_en
       ORDER BY count DESC`
    );
    const [skillRows] = await pool.query(
      `SELECT s.name_en, COUNT(*) AS count
       FROM member_skills ms
       JOIN skills s ON s.id = ms.skill_id
       JOIN alumni_members m ON m.id = ms.member_id AND m.deleted_at IS NULL
       GROUP BY s.name_en
       ORDER BY count DESC
       LIMIT 10`
    );
    return { byGender: genderRows, topSkills: skillRows };
  },
};
