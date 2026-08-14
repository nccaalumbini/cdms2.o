// Creates and migrates+seeds an isolated test database, driven by
// server/.env.test. NOT run automatically by anything — this is the
// explicit manual step before `npm test` in server/ can pass.
//
//   node database/setup-test-db.js
//
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envFile = path.join(__dirname, '..', 'server', '.env.test');
dotenv.config({ path: envFile });

async function ensureDatabaseExists() {
  const dbName = process.env.DB_NAME || 'nccaa_cadet_test';
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
  return dbName;
}

function run(script, args = []) {
  execFileSync('node', [script, ...args], {
    cwd: __dirname,
    env: { ...process.env, DOTENV_PATH: envFile },
    stdio: 'inherit',
  });
}

async function main() {
  const dbName = await ensureDatabaseExists();
  console.log(`Test database "${dbName}" ready. Running migrations...`);
  run('migrate.js', ['up']);
  console.log('Running seeds...');
  run('seed.js');
  console.log('Test database setup complete.');
}

main().catch((error) => {
  console.error('Test database setup failed:', error.message);
  process.exit(1);
});
