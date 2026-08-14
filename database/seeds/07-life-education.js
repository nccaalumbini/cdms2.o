const LIFE_STATUSES = [
  { id: 1, code: 'STUDYING', name_ne: 'अध्ययनरत', name_en: 'Studying' },
  { id: 2, code: 'UNEMPLOYED', name_ne: 'बेरोजगार', name_en: 'Unemployed' },
  { id: 3, code: 'EMPLOYED', name_ne: 'रोजगारी', name_en: 'Employed' },
  { id: 4, code: 'SELF_EMPLOYED', name_ne: 'स्व-रोजगार', name_en: 'Self-Employed' },
  { id: 5, code: 'FOREIGN_EMPLOYMENT', name_ne: 'वैदेशिक रोजगार', name_en: 'Foreign Employment' },
];

const EDUCATION_LEVELS = [
  { id: 1, code: 'SECONDARY', name_ne: 'मा.वि. तह', name_en: 'Secondary Level', level_order: 1 },
  { id: 2, code: 'PLUS_TWO', name_ne: '+2', name_en: '+2 / Higher Secondary', level_order: 2 },
  { id: 3, code: 'BACHELOR', name_ne: 'स्नातक', name_en: "Bachelor's", level_order: 3 },
  { id: 4, code: 'MASTERS', name_ne: 'स्नातकोत्तर', name_en: "Master's", level_order: 4 },
  { id: 5, code: 'PHD', name_ne: 'विद्यावारिधि', name_en: 'PhD', level_order: 5 },
];

export async function seedLifeStatuses(connection) {
  for (const s of LIFE_STATUSES) {
    await connection.query(
      `INSERT INTO life_statuses (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [s.id, s.code, s.name_ne, s.name_en]
    );
  }
  console.log(`Seeded ${LIFE_STATUSES.length} life statuses.`);
}

export async function seedEducationLevels(connection) {
  for (const e of EDUCATION_LEVELS) {
    await connection.query(
      `INSERT INTO education_levels (id, code, name_ne, name_en, level_order) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en), level_order = VALUES(level_order)`,
      [e.id, e.code, e.name_ne, e.name_en, e.level_order]
    );
  }
  console.log(`Seeded ${EDUCATION_LEVELS.length} education levels.`);
}
