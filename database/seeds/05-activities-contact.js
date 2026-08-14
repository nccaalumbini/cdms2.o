const ACTIVITY_TYPES = [
  { id: 1, code: 'SOCIAL_SERVICE', name_ne: 'सामाजिक सेवा', name_en: 'Social Service' },
  { id: 2, code: 'CLEANLINESS', name_ne: 'सरसफाई', name_en: 'Cleanliness Campaign' },
  { id: 3, code: 'DISASTER_MANAGEMENT', name_ne: 'विपद् व्यवस्थापन', name_en: 'Disaster Management' },
  { id: 4, code: 'RESCUE_RELIEF', name_ne: 'उद्धार तथा राहत', name_en: 'Rescue & Relief' },
  { id: 5, code: 'TREE_PLANTATION', name_ne: 'वृक्षारोपण', name_en: 'Tree Plantation' },
  { id: 6, code: 'AWARENESS_PROGRAM', name_ne: 'चेतनामूलक कार्यक्रम', name_en: 'Awareness Program' },
  { id: 7, code: 'VOLUNTEERING', name_ne: 'स्वयंसेवा', name_en: 'Volunteering' },
  { id: 8, code: 'TRAFFIC_MANAGEMENT', name_ne: 'ट्राफिक व्यवस्थापन', name_en: 'Traffic Management' },
  { id: 9, code: 'BLOOD_DONATION', name_ne: 'रक्तदान', name_en: 'Blood Donation' },
  { id: 10, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other' },
];

const CONTACT_METHODS = [
  { id: 1, code: 'PHONE', name_ne: 'फोन', name_en: 'Phone' },
  { id: 2, code: 'SMS', name_ne: 'एसएमएस', name_en: 'SMS' },
  { id: 3, code: 'EMAIL', name_ne: 'इमेल', name_en: 'Email' },
];

export async function seedActivitiesAndContact(connection) {
  for (const a of ACTIVITY_TYPES) {
    await connection.query(
      `INSERT INTO activity_types (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [a.id, a.code, a.name_ne, a.name_en]
    );
  }
  for (const c of CONTACT_METHODS) {
    await connection.query(
      `INSERT INTO contact_methods (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [c.id, c.code, c.name_ne, c.name_en]
    );
  }
  console.log(`Seeded ${ACTIVITY_TYPES.length} activity types, ${CONTACT_METHODS.length} contact methods.`);
}
