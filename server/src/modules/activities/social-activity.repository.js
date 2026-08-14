import { pool } from '../../config/database.js';

const BASE_SELECT = `
  SELECT id, member_id, activity_type_id, organization_id, title, activity_date,
         activity_date_raw, location, description, coordination_details, effectiveness,
         created_at, updated_at
  FROM social_activities
`;

export const socialActivityRepository = {
  async listForMember(memberId) {
    const [rows] = await pool.query(
      `${BASE_SELECT} WHERE member_id = ? AND deleted_at IS NULL ORDER BY activity_date DESC, id DESC`,
      [memberId]
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(`${BASE_SELECT} WHERE id = ? AND deleted_at IS NULL`, [id]);
    return rows[0] ?? null;
  },

  async create(memberId, fields) {
    const { activityTypeId, organizationId, title, activityDate, location, description, coordinationDetails } = fields;
    const [result] = await pool.query(
      `INSERT INTO social_activities
         (member_id, activity_type_id, organization_id, title, activity_date, location, description, coordination_details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        memberId,
        activityTypeId ?? null,
        organizationId ?? null,
        title ?? null,
        activityDate ?? null,
        location ?? null,
        description ?? null,
        coordinationDetails ?? null,
      ]
    );
    return result.insertId;
  },

  async update(id, fields) {
    const columnMap = {
      activityTypeId: 'activity_type_id',
      organizationId: 'organization_id',
      title: 'title',
      activityDate: 'activity_date',
      location: 'location',
      description: 'description',
      coordinationDetails: 'coordination_details',
      effectiveness: 'effectiveness',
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
    await pool.query(`UPDATE social_activities SET ${columns.join(', ')} WHERE id = ?`, values);
  },

  async softDelete(id) {
    await pool.query('UPDATE social_activities SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
  },
};
