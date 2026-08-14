const GENDERS = [
  { id: 1, code: 'MALE', name_ne: 'पुरुष', name_en: 'Male' },
  { id: 2, code: 'FEMALE', name_ne: 'महिला', name_en: 'Female' },
  { id: 3, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other' },
];

const MEMBER_STATUSES = [
  { id: 1, code: 'ACTIVE', name_ne: 'सक्रिय', name_en: 'Active' },
  { id: 2, code: 'INACTIVE', name_ne: 'निष्क्रिय', name_en: 'Inactive' },
  { id: 3, code: 'DECEASED', name_ne: 'दिवंगत', name_en: 'Deceased' },
  { id: 4, code: 'MERGED_DUPLICATE', name_ne: 'मर्ज गरिएको', name_en: 'Merged Duplicate' },
];

export async function seedMemberStatuses(connection) {
  for (const g of GENDERS) {
    await connection.query(
      `INSERT INTO genders (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [g.id, g.code, g.name_ne, g.name_en]
    );
  }
  for (const s of MEMBER_STATUSES) {
    await connection.query(
      `INSERT INTO member_statuses (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [s.id, s.code, s.name_ne, s.name_en]
    );
  }
  console.log(`Seeded ${GENDERS.length} genders, ${MEMBER_STATUSES.length} member statuses.`);
}
