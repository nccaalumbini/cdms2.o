import { pool } from '../../config/database.js';

export const memberSkillsRepository = {
  async listForMember(memberId) {
    const [rows] = await pool.query(
      `SELECT s.id, s.code, s.name_ne, s.name_en, s.category_id
       FROM member_skills ms
       JOIN skills s ON s.id = ms.skill_id
       WHERE ms.member_id = ?
       ORDER BY s.name_en`,
      [memberId]
    );
    return rows;
  },

  async exists(memberId, skillId) {
    const [rows] = await pool.query('SELECT id FROM member_skills WHERE member_id = ? AND skill_id = ?', [
      memberId,
      skillId,
    ]);
    return rows.length > 0;
  },

  async attach(memberId, skillId) {
    await pool.query('INSERT INTO member_skills (member_id, skill_id) VALUES (?, ?)', [memberId, skillId]);
  },

  async detach(memberId, skillId) {
    await pool.query('DELETE FROM member_skills WHERE member_id = ? AND skill_id = ?', [memberId, skillId]);
  },
};
