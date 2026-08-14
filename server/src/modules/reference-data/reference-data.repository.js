import { pool } from '../../config/database.js';

// All of these tables share the same controlled-vocabulary shape:
// id, code, name_ne, name_en, status. A shared query builder avoids
// repeating the same SELECT eight times over.
function listActiveLookup(table, orderBy = 'id') {
  return async () => {
    const [rows] = await pool.query(
      `SELECT id, code, name_ne, name_en FROM ${table} WHERE status = ? ORDER BY ${orderBy}`,
      ['ACTIVE']
    );
    return rows;
  };
}

export const referenceDataRepository = {
  listGenders: listActiveLookup('genders'),
  listMemberStatuses: listActiveLookup('member_statuses'),
  listContactMethods: listActiveLookup('contact_methods'),
  listNccDivisions: listActiveLookup('ncc_divisions'),
  listNccTrainingSchools: listActiveLookup('ncc_training_schools', 'name_en'),
  listSkillCategories: listActiveLookup('skill_categories'),
  listOrganizationTypes: listActiveLookup('organization_types'),
  listActivityTypes: listActiveLookup('activity_types'),
  listLifeStatuses: listActiveLookup('life_statuses'),
  listAssociationLevels: listActiveLookup('association_levels'),
  listActivityBarrierReasons: listActiveLookup('activity_barrier_reasons'),
  listFuturePlanOptions: listActiveLookup('future_plan_options'),
  listTrainingImpactOptions: listActiveLookup('training_impact_options'),

  async listEducationLevels() {
    const [rows] = await pool.query(
      'SELECT id, code, name_ne, name_en, level_order FROM education_levels WHERE status = ? ORDER BY level_order',
      ['ACTIVE']
    );
    return rows;
  },

  async listNccRanks() {
    const [rows] = await pool.query(
      'SELECT id, code, name_ne, name_en, rank_order FROM ncc_ranks WHERE status = ? ORDER BY rank_order',
      ['ACTIVE']
    );
    return rows;
  },

  async listSkills() {
    const [rows] = await pool.query(
      `SELECT s.id, s.code, s.name_ne, s.name_en, s.category_id, sc.name_en AS category_name_en
       FROM skills s
       LEFT JOIN skill_categories sc ON sc.id = s.category_id
       WHERE s.status = ?
       ORDER BY s.name_en`,
      ['ACTIVE']
    );
    return rows;
  },
};
