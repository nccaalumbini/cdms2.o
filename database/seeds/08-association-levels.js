const ASSOCIATION_LEVELS = [
  { id: 1, code: 'DISTRICT', name_ne: 'जिल्ला', name_en: 'District' },
  { id: 2, code: 'LOCAL', name_ne: 'स्थानीय तह', name_en: 'Local Level' },
  { id: 3, code: 'PROVINCE', name_ne: 'प्रदेश', name_en: 'Province' },
  {
    id: 4,
    code: 'OTHER_DEPARTMENT_OR_SUBCOMMITTEE',
    name_ne: 'अन्य विभाग वा उपसमिति',
    name_en: 'Other Department / Subcommittee',
  },
  { id: 5, code: 'ADVISOR', name_ne: 'सल्लाहकार', name_en: 'Advisor' },
  { id: 6, code: 'CENTRAL', name_ne: 'केन्द्र', name_en: 'Central' },
  { id: 7, code: 'KATHMANDU_VALLEY', name_ne: 'काठमाण्डौ उपत्यका', name_en: 'Kathmandu Valley' },
];

export async function seedAssociationLevels(connection) {
  for (const a of ASSOCIATION_LEVELS) {
    await connection.query(
      `INSERT INTO association_levels (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [a.id, a.code, a.name_ne, a.name_en]
    );
  }
  console.log(`Seeded ${ASSOCIATION_LEVELS.length} association levels.`);
}
