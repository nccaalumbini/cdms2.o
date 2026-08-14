// Order matches the fixed Google Forms checkbox-group order, reverse-engineered from
// which multi-select combinations actually occur in the source workbook (a form always
// serializes selected checkboxes in form-definition order, not selection order).

const ACTIVITY_BARRIER_REASONS = [
  { id: 1, code: 'NO_OPPORTUNITY', name_ne: 'अवसर नपाएर', name_en: 'Did not get the opportunity' },
  { id: 2, code: 'BUSY_STUDY', name_ne: 'पढाईमा व्यस्त भएर', name_en: 'Busy with studies' },
  { id: 3, code: 'LACK_OF_KNOWLEDGE', name_ne: 'ज्ञान नभएर', name_en: 'Lack of knowledge' },
  { id: 4, code: 'FAMILY_NOT_AGREE', name_ne: 'घरपरिवार नमानेर', name_en: 'Family did not agree' },
  { id: 5, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other' },
];

const FUTURE_PLAN_OPTIONS = [
  {
    id: 1,
    code: 'GOVT_SERVICE',
    name_ne: 'नेपाली सेना, नेपाल प्रहरी, शसत्र प्रहरी वा अन्य सरकारी सेवा',
    name_en: 'Nepal Army, Nepal Police, Armed Police, or other government service',
  },
  {
    id: 2,
    code: 'DOMESTIC_HIGHER_EDUCATION',
    name_ne: 'नेपालमै उच्च शिक्षा',
    name_en: 'Higher education within Nepal',
  },
  { id: 3, code: 'DOMESTIC_EMPLOYMENT', name_ne: 'नेपालमै रोजगारी', name_en: 'Employment within Nepal' },
  { id: 4, code: 'GO_ABROAD', name_ne: 'विदेश जान्छु', name_en: 'Going abroad' },
  { id: 5, code: 'DONT_KNOW', name_ne: 'थाहा छैन', name_en: "Don't know" },
  { id: 6, code: 'CONFUSED', name_ne: 'के गर्ने अन्योलमा छु', name_en: 'Undecided / confused about what to do' },
];

const TRAINING_IMPACT_OPTIONS = [
  {
    id: 1,
    code: 'DISCIPLINE_LOYALTY',
    name_ne: 'अनुशासन र वफादारितामा वृद्धि',
    name_en: 'Increased discipline and loyalty',
  },
  { id: 2, code: 'TIME_MANAGEMENT', name_ne: 'समय व्यवस्थापन', name_en: 'Time management' },
  { id: 3, code: 'PERSONALITY_DEVELOPMENT', name_ne: 'व्यक्तित्व विकास', name_en: 'Personality development' },
  {
    id: 4,
    code: 'LEADERSHIP_INCREASE',
    name_ne: 'नेतृत्व क्षमतामा वृद्धि',
    name_en: 'Increased leadership capability',
  },
  { id: 5, code: 'UNITY_DEVELOPMENT', name_ne: 'एकताको भाव विकास', name_en: 'Developed sense of unity' },
  // Canonical spelling used for display; the source workbook also contains an
  // unaccented variant ("सकरात्मक") for the same option — both map to this option
  // during import (see server/src/modules/imports/config/field-mappings.js).
  { id: 6, code: 'POSITIVE_IMPACT', name_ne: 'सकारात्मक प्रभाव परेको', name_en: 'Had a positive impact' },
  { id: 7, code: 'ALL_OF_THE_ABOVE', name_ne: 'माथिका सबै', name_en: 'All of the above' },
  {
    id: 8,
    code: 'NO_SIGNIFICANT_IMPACT',
    name_ne: 'खासै सकारात्मक प्रभाव नपरेको',
    name_en: 'No significant positive impact',
  },
];

async function upsertLookup(connection, table, rows) {
  for (const r of rows) {
    await connection.query(
      `INSERT INTO ${table} (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [r.id, r.code, r.name_ne, r.name_en]
    );
  }
}

export async function seedActivityBarrierReasons(connection) {
  await upsertLookup(connection, 'activity_barrier_reasons', ACTIVITY_BARRIER_REASONS);
  console.log(`Seeded ${ACTIVITY_BARRIER_REASONS.length} activity barrier reasons.`);
}

export async function seedFuturePlanOptions(connection) {
  await upsertLookup(connection, 'future_plan_options', FUTURE_PLAN_OPTIONS);
  console.log(`Seeded ${FUTURE_PLAN_OPTIONS.length} future plan options.`);
}

export async function seedTrainingImpactOptions(connection) {
  await upsertLookup(connection, 'training_impact_options', TRAINING_IMPACT_OPTIONS);
  console.log(`Seeded ${TRAINING_IMPACT_OPTIONS.length} training impact options.`);
}
