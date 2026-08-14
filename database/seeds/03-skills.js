const CATEGORIES = [
  { id: 1, code: 'SPORTS', name_ne: 'खेलकुद', name_en: 'Sports' },
  { id: 2, code: 'ARTS_CULTURE', name_ne: 'कला तथा संस्कृति', name_en: 'Arts & Culture' },
  { id: 3, code: 'DISASTER_MANAGEMENT', name_ne: 'विपद् व्यवस्थापन', name_en: 'Disaster Management' },
  { id: 4, code: 'IT_TECHNOLOGY', name_ne: 'सूचना प्रविधि', name_en: 'IT & Technology' },
  { id: 5, code: 'LEADERSHIP', name_ne: 'नेतृत्व', name_en: 'Leadership & Organizing' },
  { id: 6, code: 'FIRST_AID_MEDICAL', name_ne: 'प्राथमिक उपचार', name_en: 'First Aid & Medical' },
];

// Each skill is a single controlled option. Note: some source labels contain
// internal commas (e.g. "Sports (Football, Volleyball, Cricket, etc.)") and
// must remain one skill row, not be comma-split during import.
const SKILLS = [
  {
    id: 1,
    category_id: 1,
    code: 'SPORTS_GENERAL',
    name_ne: 'खेलकुद (फुटबल, भलिबल, क्रिकेट, आदि)',
    name_en: 'Sports (Football, Volleyball, Cricket, etc.)',
  },
  { id: 2, category_id: 2, code: 'MUSIC_DANCE', name_ne: 'संगीत तथा नृत्य', name_en: 'Music & Dance' },
  { id: 3, category_id: 3, code: 'DISASTER_RESCUE', name_ne: 'विपद् उद्धार सीप', name_en: 'Disaster Rescue Skills' },
  { id: 4, category_id: 3, code: 'FIRST_AID', name_ne: 'प्राथमिक उपचार', name_en: 'First Aid' },
  {
    id: 5,
    category_id: 4,
    code: 'COMPUTER_IT',
    name_ne: 'कम्प्युटर तथा सूचना प्रविधि',
    name_en: 'Computer & IT Skills',
  },
  { id: 6, category_id: 5, code: 'PUBLIC_SPEAKING', name_ne: 'सार्वजनिक सम्बोधन', name_en: 'Public Speaking' },
  { id: 7, category_id: 5, code: 'ORGANIZING_EVENTS', name_ne: 'कार्यक्रम व्यवस्थापन', name_en: 'Event Organizing' },
  { id: 8, category_id: null, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other' },
];

export async function seedSkills(connection) {
  for (const c of CATEGORIES) {
    await connection.query(
      `INSERT INTO skill_categories (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [c.id, c.code, c.name_ne, c.name_en]
    );
  }
  for (const s of SKILLS) {
    await connection.query(
      `INSERT INTO skills (id, category_id, code, name_ne, name_en) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [s.id, s.category_id, s.code, s.name_ne, s.name_en]
    );
  }
  console.log(`Seeded ${CATEGORIES.length} skill categories, ${SKILLS.length} skills.`);
  console.log(
    'Note: skills list is a starting baseline — extend it from the actual Excel checkbox options during import mapping, one option per row, without splitting on internal commas.'
  );
}
