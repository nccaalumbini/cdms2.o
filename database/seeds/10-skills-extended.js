// Extends the baseline skills catalog (03-skills.js) with the actual checkbox-group
// options confirmed present in the source workbook's skills column. Each entry here is
// one atomic Google Forms checkbox option — several of them contain internal commas
// (e.g. "Acting, Drama, Street Show, Dance, Singing") and must be matched as a whole
// phrase during import, never comma-split. SPORTS_GENERAL reuses the code already
// seeded by 03-skills.js and just refreshes its label to the exact source wording.
const SKILLS = [
  {
    code: 'SPORTS_GENERAL',
    category_id: 1,
    name_ne: 'खेलकुद (फुटबल, भलिबल, क्रिकेट, लगायत अन्य)',
    name_en: 'Sports (Football, Volleyball, Cricket, etc.)',
  },
  {
    code: 'PERFORMING_ARTS',
    category_id: 2,
    name_ne: 'अभिनय, नाटक, स्ट्रिट शो, नृत्य, गायन',
    name_en: 'Acting, Drama, Street Show, Dance, Singing',
  },
  {
    code: 'DISASTER_FIRST_AID',
    category_id: 3,
    name_ne: 'विपद् व्यवस्थापन र प्राथमिक उपचार',
    name_en: 'Disaster Management & First Aid',
  },
  {
    code: 'LEADERSHIP_UNITY',
    category_id: 5,
    name_ne: 'नेतृत्व र एकता',
    name_en: 'Leadership & Unity',
  },
  {
    code: 'CROWD_TRAFFIC_MGMT',
    category_id: null,
    name_ne: 'भीड एवं ट्राफिक नियन्त्रण र व्यवस्थापन',
    name_en: 'Crowd & Traffic Control Management',
  },
  {
    code: 'VIDEO_EDITING',
    category_id: 4,
    name_ne: 'भिडियो एडिटिङ्',
    name_en: 'Video Editing',
  },
  {
    code: 'PAINTING_SKETCH',
    category_id: 2,
    name_ne: 'पेन्टिङ्ग, स्केच वा ड्रविङ',
    name_en: 'Painting, Sketching or Drawing',
  },
  {
    code: 'IT_PROGRAMMING_WEB',
    category_id: 4,
    name_ne: 'आई.टी., प्रोग्रामिङ, कोडिङ्, वेब डिजाईन',
    name_en: 'IT, Programming, Coding, Web Design',
  },
  {
    code: 'DESIGN_3D',
    category_id: 4,
    name_ne: '3D डिजाईन',
    name_en: '3D Design',
  },
];

export async function seedSkillsExtended(connection) {
  for (const s of SKILLS) {
    await connection.query(
      `INSERT INTO skills (category_id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en), category_id = VALUES(category_id)`,
      [s.category_id, s.code, s.name_ne, s.name_en]
    );
  }
  console.log(`Seeded/updated ${SKILLS.length} source-derived skill options.`);
}
