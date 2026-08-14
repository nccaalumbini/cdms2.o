const ORG_TYPES = [
  { id: 1, code: 'NCC_ALUMNI', name_ne: 'NCC पूर्व विद्यार्थी संघ', name_en: 'NCC Alumni Association' },
  { id: 2, code: 'YOUTH_SOCIAL', name_ne: 'युवा तथा सामाजिक संस्था', name_en: 'Youth / Social Organization' },
  { id: 3, code: 'HUMANITARIAN', name_ne: 'मानवीय सहायता संस्था', name_en: 'Humanitarian Organization' },
  { id: 4, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other' },
];

const ORGANIZATIONS = [
  {
    id: 1,
    organization_type_id: 1,
    name_en: 'NCC Alumni Association Nepal',
    name_ne: 'NCC पूर्व विद्यार्थी संघ नेपाल',
  },
  { id: 2, organization_type_id: 2, name_en: 'Nepal Scouts', name_ne: 'नेपाल स्काउट' },
  { id: 3, organization_type_id: 3, name_en: 'Nepal Red Cross Society', name_ne: 'नेपाल रेडक्रस सोसाइटी' },
  { id: 4, organization_type_id: 3, name_en: 'Blood Donors Society', name_ne: 'रक्तदाता समाज' },
];

export async function seedOrganizations(connection) {
  for (const t of ORG_TYPES) {
    await connection.query(
      `INSERT INTO organization_types (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [t.id, t.code, t.name_ne, t.name_en]
    );
  }
  for (const o of ORGANIZATIONS) {
    await connection.query(
      `INSERT INTO organizations (id, organization_type_id, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne)`,
      [o.id, o.organization_type_id, o.name_ne, o.name_en]
    );
  }
  console.log(`Seeded ${ORG_TYPES.length} organization types, ${ORGANIZATIONS.length} organizations.`);
}
