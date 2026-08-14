import mysql from 'mysql2/promise';
import { env } from './env.js';

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  database: env.db.database,
  user: env.db.user,
  password: env.db.password,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 10,
  idleTimeout: 60000,
  queueLimit: 0,
  dateStrings: true,
  charset: 'UTF8MB4_UNICODE_CI',
  timezone: 'Z',
  connectTimeout: 10000,
});

// Without this listener, an error on an idle pooled connection (e.g. the DB
// restarting) is an unhandled 'error' event, which crashes the process.
pool.on('error', (error) => {
  console.error('MySQL pool error:', error);
});

export async function verifyDatabaseConnection() {
  await pool.query('SELECT 1');
}

export async function withTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
