const DIVISIONS = [
  { id: 1, code: 'JUNIOR', name_ne: 'जुनियर', name_en: 'Junior Division' },
  { id: 2, code: 'SENIOR', name_ne: 'सिनियर', name_en: 'Senior Division' },
];

// rank_order supports hierarchy sorting from lowest to highest.
const RANKS = [
  { id: 1, code: 'CADET', name_ne: 'क्याडेट', name_en: 'Cadet', rank_order: 1 },
  { id: 2, code: 'LCPL', name_ne: 'लान्स कर्पोरल', name_en: 'Lance Corporal', rank_order: 2 },
  { id: 3, code: 'CPL', name_ne: 'कर्पोरल', name_en: 'Corporal', rank_order: 3 },
  { id: 4, code: 'SGT', name_ne: 'सार्जेन्ट', name_en: 'Sergeant', rank_order: 4 },
  { id: 5, code: 'QMS', name_ne: 'क्वार्टर मास्टर सार्जेन्ट', name_en: 'Quarter Master Sergeant', rank_order: 5 },
  {
    id: 6,
    code: 'PJUO',
    name_ne: 'प्लाटुन जुनियर अन्डर अफिसर',
    name_en: 'Platoon Junior Under Officer',
    rank_order: 6,
  },
  { id: 7, code: 'CJUO', name_ne: 'कम्पनी जुनियर अन्डर अफिसर', name_en: 'Company Junior Under Officer', rank_order: 7 },
  { id: 8, code: 'SUO', name_ne: 'सिनियर अन्डर अफिसर', name_en: 'Senior Under Officer', rank_order: 8 },
];

// Only training schools explicitly identified in the source data audit are seeded here.
// district_id/local_government_id are left null pending confirmed locations.
const TRAINING_SCHOOLS = [
  {
    id: 1,
    code: 'MID_HATTIKHOR',
    name_ne: 'मध्य क्षेत्रीय NCC तालिम केन्द्र, हात्तिखोर',
    name_en: 'Mid Regional NCC Training School, Hattikhor',
  },
  {
    id: 2,
    code: 'WESTERN_KOHALPUR',
    name_ne: 'पश्चिमाञ्चल NCC तालिम केन्द्र, कोहलपुर',
    name_en: 'Western Regional NCC Training School, Kohalpur',
  },
  {
    id: 3,
    code: 'MID_EASTERN_BARDIBAS',
    name_ne: 'मध्यपूर्वाञ्चल NCC तालिम केन्द्र, बर्दिबास',
    name_en: 'Mid-Eastern Regional NCC Training School, Bardibas',
  },
  {
    id: 4,
    code: 'EASTERN_MORANG',
    name_ne: 'पूर्वाञ्चल NCC तालिम केन्द्र, मोरङ',
    name_en: 'Eastern Regional NCC Training School, Morang',
  },
  { id: 5, code: 'OTHER', name_ne: 'अन्य', name_en: 'Other / Unspecified' },
];

export async function seedNcc(connection) {
  for (const d of DIVISIONS) {
    await connection.query(
      `INSERT INTO ncc_divisions (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [d.id, d.code, d.name_ne, d.name_en]
    );
  }
  for (const r of RANKS) {
    await connection.query(
      `INSERT INTO ncc_ranks (id, code, name_ne, name_en, rank_order) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en), rank_order = VALUES(rank_order)`,
      [r.id, r.code, r.name_ne, r.name_en, r.rank_order]
    );
  }
  for (const s of TRAINING_SCHOOLS) {
    await connection.query(
      `INSERT INTO ncc_training_schools (id, code, name_ne, name_en) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en)`,
      [s.id, s.code, s.name_ne, s.name_en]
    );
  }
  console.log(
    `Seeded ${DIVISIONS.length} NCC divisions, ${RANKS.length} ranks, ${TRAINING_SCHOOLS.length} training schools.`
  );
  console.log(
    'Note: ncc_batches is intentionally left unseeded — batches must come from validated import data (see docs).'
  );
}
