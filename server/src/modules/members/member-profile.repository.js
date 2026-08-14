import { pool } from '../../config/database.js';

export const memberProfileRepository = {
  async getLookups(memberId) {
    const [[member]] = await pool.query(
      `SELECT ls.id AS life_status_id, ls.name_en AS life_status_name, ls.name_ne AS life_status_name_ne,
              el.id AS education_level_id, el.name_en AS education_level_name, el.name_ne AS education_level_name_ne
       FROM alumni_members m
       LEFT JOIN life_statuses ls ON ls.id = m.life_status_id
       LEFT JOIN education_levels el ON el.id = m.education_level_id
       WHERE m.id = ?`,
      [memberId]
    );
    return member ?? null;
  },

  async getAssociationMembership(memberId) {
    const [rows] = await pool.query(
      `SELECT aam.membership_status, al.id AS association_level_id, al.name_en AS association_level_name, al.name_ne AS association_level_name_ne
       FROM alumni_association_memberships aam
       LEFT JOIN association_levels al ON al.id = aam.association_level_id
       WHERE aam.member_id = ?`,
      [memberId]
    );
    return rows[0] ?? null;
  },

  async getFuturePlans(memberId) {
    const [rows] = await pool.query(
      `SELECT fpo.id, fpo.code, fpo.name_en, fpo.name_ne
       FROM member_future_plans mfp JOIN future_plan_options fpo ON fpo.id = mfp.future_plan_option_id
       WHERE mfp.member_id = ? ORDER BY fpo.id`,
      [memberId]
    );
    return rows;
  },

  async getTrainingImpacts(memberId) {
    const [rows] = await pool.query(
      `SELECT tio.id, tio.code, tio.name_en, tio.name_ne
       FROM member_training_impacts mti JOIN training_impact_options tio ON tio.id = mti.training_impact_option_id
       WHERE mti.member_id = ? ORDER BY tio.id`,
      [memberId]
    );
    return rows;
  },

  async getContactPreferences(memberId) {
    const [rows] = await pool.query(
      `SELECT cm.id, cm.code, cm.name_en, cm.name_ne
       FROM member_contact_preferences mcp JOIN contact_methods cm ON cm.id = mcp.contact_method_id
       WHERE mcp.member_id = ? ORDER BY cm.id`,
      [memberId]
    );
    return rows;
  },
};
