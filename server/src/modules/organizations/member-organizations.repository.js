import { pool } from '../../config/database.js';

export const memberOrganizationsRepository = {
  async listForMember(memberId) {
    const [rows] = await pool.query(
      `SELECT o.id, o.name_ne, o.name_en, mo.role, mo.joined_date, mo.status
       FROM member_organizations mo
       JOIN organizations o ON o.id = mo.organization_id
       WHERE mo.member_id = ?
       ORDER BY o.name_en`,
      [memberId]
    );
    return rows;
  },

  async exists(memberId, organizationId) {
    const [rows] = await pool.query('SELECT id FROM member_organizations WHERE member_id = ? AND organization_id = ?', [
      memberId,
      organizationId,
    ]);
    return rows.length > 0;
  },

  async attach(memberId, { organizationId, role, joinedDate }) {
    await pool.query(
      'INSERT INTO member_organizations (member_id, organization_id, role, joined_date) VALUES (?, ?, ?, ?)',
      [memberId, organizationId, role ?? null, joinedDate ?? null]
    );
  },

  async detach(memberId, organizationId) {
    await pool.query('DELETE FROM member_organizations WHERE member_id = ? AND organization_id = ?', [
      memberId,
      organizationId,
    ]);
  },
};
