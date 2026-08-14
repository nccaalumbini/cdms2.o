import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: process.env.DOTENV_PATH || path.join(__dirname, '..', 'server', '.env') });

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

const connectionConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nccaa_cadet',
};

async function ensureMigrationsTable(connection) {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INT PRIMARY KEY AUTO_INCREMENT,
      filename VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
}

function getMigrationFiles() {
  return readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();
}

async function getAppliedMigrations(connection) {
  const [rows] = await connection.query('SELECT filename FROM schema_migrations ORDER BY filename');
  return new Set(rows.map((row) => row.filename));
}

// Splits a migration file into individual statements so a failure partway
// through reports exactly which statement failed, rather than one opaque
// error for the whole file. Safe for this repo's migrations: each one is a
// sequence of standalone `CREATE TABLE ... ;` statements with no semicolons
// inside string/identifier literals.
function splitStatements(sql) {
  return sql
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

async function up(connection) {
  await ensureMigrationsTable(connection);
  const applied = await getAppliedMigrations(connection);
  const files = getMigrationFiles();
  let ranCount = 0;

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    const statements = splitStatements(sql);
    console.log(`Applying migration: ${file} (${statements.length} statement${statements.length === 1 ? '' : 's'})`);

    for (let i = 0; i < statements.length; i += 1) {
      try {
        await connection.query(statements[i]);
      } catch (error) {
        const succeededCount = i;
        throw new Error(
          `${file}: statement ${i + 1} of ${statements.length} failed — ${error.message}\n` +
            (succeededCount > 0
              ? `MySQL DDL is not transactional: the preceding ${succeededCount} statement(s) in this file were already applied and are NOT rolled back automatically. ` +
                `Inspect the database, manually drop/fix what was partially created, then fix the migration file and re-run "npm run migrate".`
              : 'No statements in this file were applied before the failure.')
        );
      }
    }

    await connection.query('INSERT INTO schema_migrations (filename) VALUES (?)', [file]);
    ranCount += 1;
  }

  if (ranCount === 0) {
    console.log('No pending migrations. Database is up to date.');
  } else {
    console.log(`Applied ${ranCount} migration(s).`);
  }
}

async function status(connection) {
  await ensureMigrationsTable(connection);
  const applied = await getAppliedMigrations(connection);
  const files = getMigrationFiles();

  for (const file of files) {
    console.log(`${applied.has(file) ? '[applied] ' : '[pending] '}${file}`);
  }
}

async function main() {
  const command = process.argv[2] || 'up';
  const connection = await mysql.createConnection(connectionConfig);

  try {
    if (command === 'up') {
      await up(connection);
    } else if (command === 'status') {
      await status(connection);
    } else {
      console.error(`Unknown command: ${command}. Use "up" or "status".`);
      process.exitCode = 1;
    }
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('Migration failed:', error.message);
  process.exit(1);
});
