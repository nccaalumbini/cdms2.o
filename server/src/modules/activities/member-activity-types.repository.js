import { pool } from '../../config/database.js';

export const memberActivityTypesRepository = {
  async listForMember(memberId) {
    const [rows] = await pool.query(
      `SELECT at.id, at.code, at.name_ne, at.name_en
       FROM member_activity_types mat
       JOIN activity_types at ON at.id = mat.activity_type_id
       WHERE mat.member_id = ?
       ORDER BY at.name_en`,
      [memberId]
    );
    return rows;
  },

  async exists(memberId, activityTypeId) {
    const [rows] = await pool.query(
      'SELECT id FROM member_activity_types WHERE member_id = ? AND activity_type_id = ?',
      [memberId, activityTypeId]
    );
    return rows.length > 0;
  },

  async attach(memberId, activityTypeId) {
    await pool.query('INSERT INTO member_activity_types (member_id, activity_type_id) VALUES (?, ?)', [
      memberId,
      activityTypeId,
    ]);
  },

  async detach(memberId, activityTypeId) {
    await pool.query('DELETE FROM member_activity_types WHERE member_id = ? AND activity_type_id = ?', [
      memberId,
      activityTypeId,
    ]);
  },
};
