import { pool } from '../../config/database.js';

export const emergencyProfileRepository = {
  async findByMemberId(memberId) {
    const [rows] = await pool.query(
      `SELECT id, member_id, is_available, contact_method_id, notes, last_verified_at, created_at, updated_at
       FROM emergency_profiles WHERE member_id = ?`,
      [memberId]
    );
    return rows[0] ?? null;
  },

  async upsert(memberId, { isAvailable, contactMethodId, notes }) {
    await pool.query(
      `INSERT INTO emergency_profiles (member_id, is_available, contact_method_id, notes, last_verified_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE
         is_available = VALUES(is_available),
         contact_method_id = VALUES(contact_method_id),
         notes = VALUES(notes),
         last_verified_at = CURRENT_TIMESTAMP`,
      [memberId, isAvailable ?? false, contactMethodId ?? null, notes ?? null]
    );
  },
};
