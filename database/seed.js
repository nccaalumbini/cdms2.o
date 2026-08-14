import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { seedGeography } from './seeds/01-geography.js';
import { seedNcc } from './seeds/02-ncc.js';
import { seedSkills } from './seeds/03-skills.js';
import { seedOrganizations } from './seeds/04-organizations.js';
import { seedActivitiesAndContact } from './seeds/05-activities-contact.js';
import { seedMemberStatuses } from './seeds/06-member-statuses.js';
import { seedLifeStatuses, seedEducationLevels } from './seeds/07-life-education.js';
import { seedAssociationLevels } from './seeds/08-association-levels.js';
import {
  seedActivityBarrierReasons,
  seedFuturePlanOptions,
  seedTrainingImpactOptions,
} from './seeds/09-activity-future-training-options.js';
import { seedSkillsExtended } from './seeds/10-skills-extended.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: process.env.DOTENV_PATH || path.join(__dirname, '..', 'server', '.env') });

const connectionConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nccaa_cadet',
  multipleStatements: true,
};

async function main() {
  const connection = await mysql.createConnection(connectionConfig);
  try {
    await seedGeography(connection, path.join(__dirname, 'seeds'));
    await seedNcc(connection);
    await seedSkills(connection);
    await seedOrganizations(connection);
    await seedActivitiesAndContact(connection);
    await seedMemberStatuses(connection);
    await seedLifeStatuses(connection);
    await seedEducationLevels(connection);
    await seedAssociationLevels(connection);
    await seedActivityBarrierReasons(connection);
    await seedFuturePlanOptions(connection);
    await seedTrainingImpactOptions(connection);
    await seedSkillsExtended(connection);
    console.log('Seeding complete.');
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});
