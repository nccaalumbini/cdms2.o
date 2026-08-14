import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { provinces } from './data/provinces.js';
import { districts } from './data/districts.js';

const LOCAL_GOVERNMENT_TYPES = [
  { id: 1, code: 'METROPOLITAN', name_ne: 'महानगरपालिका', name_en: 'Metropolitan City', category: 'URBAN' },
  { id: 2, code: 'SUB_METROPOLITAN', name_ne: 'उपमहानगरपालिका', name_en: 'Sub-Metropolitan City', category: 'URBAN' },
  { id: 3, code: 'MUNICIPALITY', name_ne: 'नगरपालिका', name_en: 'Municipality', category: 'URBAN' },
  { id: 4, code: 'RURAL_MUNICIPALITY', name_ne: 'गाउँपालिका', name_en: 'Rural Municipality', category: 'RURAL' },
];

async function seedProvinces(connection) {
  for (const p of provinces) {
    await connection.query(
      `INSERT INTO provinces (id, code, name_ne, name_en, display_name, status)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE')
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en), display_name = VALUES(display_name)`,
      [p.id, p.code, p.name_ne, p.name_en, `${p.name_ne} (${p.name_en})`]
    );
  }
  console.log(`Seeded ${provinces.length} provinces.`);
}

async function seedDistricts(connection) {
  for (const d of districts) {
    await connection.query(
      `INSERT INTO districts (id, province_id, code, name_ne, name_en, display_name, status)
       VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
       ON DUPLICATE KEY UPDATE province_id = VALUES(province_id), name_en = VALUES(name_en), display_name = VALUES(display_name)`,
      [d.id, d.province_id, d.code, d.name_ne, d.name_en, d.name_en]
    );
  }
  console.log(`Seeded ${districts.length} districts.`);
}

async function seedLocalGovernmentTypes(connection) {
  for (const t of LOCAL_GOVERNMENT_TYPES) {
    await connection.query(
      `INSERT INTO local_government_types (id, code, name_ne, name_en, category)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name_ne = VALUES(name_ne), name_en = VALUES(name_en), category = VALUES(category)`,
      [t.id, t.code, t.name_ne, t.name_en, t.category]
    );
  }
  console.log(`Seeded ${LOCAL_GOVERNMENT_TYPES.length} local government types.`);
}

function parseCsv(content) {
  const [headerLine, ...lines] = content.trim().split(/\r?\n/);
  const headers = headerLine.split(',').map((h) => h.trim());
  return lines
    .filter((line) => line.trim().length > 0)
    .map((line) => {
      const cells = line.split(',').map((c) => c.trim());
      return Object.fromEntries(headers.map((h, i) => [h, cells[i]]));
    });
}

async function seedLocalGovernmentsFromCsv(connection, seedsDir) {
  const filePath = path.join(seedsDir, 'data', 'local_governments.csv');
  if (!existsSync(filePath)) {
    console.log(
      'Skipping local_governments: data/local_governments.csv not present. See README for sourcing the full MoFAGA dataset.'
    );
    return;
  }
  const rows = parseCsv(readFileSync(filePath, 'utf8'));
  for (const row of rows) {
    await connection.query(
      `INSERT INTO local_governments (id, district_id, local_government_type_id, code, name_ne, name_en, short_name, display_name, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
       ON DUPLICATE KEY UPDATE name_en = VALUES(name_en), display_name = VALUES(display_name)`,
      [
        row.id,
        row.district_id,
        row.local_government_type_id,
        row.code || null,
        row.name_ne || row.name_en,
        row.name_en,
        row.short_name || null,
        row.name_en,
      ]
    );
  }
  console.log(`Seeded ${rows.length} local governments from CSV.`);
}

async function seedWardsFromCsv(connection, seedsDir) {
  const filePath = path.join(seedsDir, 'data', 'wards.csv');
  if (!existsSync(filePath)) {
    console.log('Skipping wards: data/wards.csv not present. See README for sourcing the full MoFAGA dataset.');
    return;
  }
  const rows = parseCsv(readFileSync(filePath, 'utf8'));
  for (const row of rows) {
    await connection.query(
      `INSERT INTO wards (id, local_government_id, ward_number, name_ne, name_en, status)
       VALUES (?, ?, ?, ?, ?, 'ACTIVE')
       ON DUPLICATE KEY UPDATE ward_number = VALUES(ward_number)`,
      [row.id, row.local_government_id, row.ward_number, row.name_ne || null, row.name_en || null]
    );
  }
  console.log(`Seeded ${rows.length} wards from CSV.`);
}

export async function seedGeography(connection, seedsDir) {
  await seedProvinces(connection);
  await seedDistricts(connection);
  await seedLocalGovernmentTypes(connection);
  await seedLocalGovernmentsFromCsv(connection, seedsDir);
  await seedWardsFromCsv(connection, seedsDir);
}
