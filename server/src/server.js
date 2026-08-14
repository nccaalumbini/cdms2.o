import { app } from './app.js';
import { env } from './config/env.js';
import { pool, verifyDatabaseConnection } from './config/database.js';

const SHUTDOWN_TIMEOUT_MS = 10000;

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception, shutting down:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection, shutting down:', reason);
  process.exit(1);
});

async function main() {
  try {
    await verifyDatabaseConnection();
  } catch (error) {
    console.error('Startup aborted: could not connect to the database.', error.message);
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`NCCAA Cadet Management API listening on port ${env.port} (${env.nodeEnv})`);
  });

  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, shutting down gracefully...`);

    const forceExitTimer = setTimeout(() => {
      console.error('Graceful shutdown timed out, forcing exit.');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();

    server.close(async (closeError) => {
      if (closeError) {
        console.error('Error closing HTTP server:', closeError);
      } else {
        console.log('HTTP server closed.');
      }

      try {
        await pool.end();
        console.log('Database pool closed.');
      } catch (poolError) {
        console.error('Error closing database pool:', poolError);
      }

      clearTimeout(forceExitTimer);
      process.exit(closeError ? 1 : 0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main();
