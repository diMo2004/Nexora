import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl:
    process.env.DATABASE_SSL === 'true'
      ? {
          rejectUnauthorized:
            process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
        }
      : undefined,
});

pool.on('error', (error) => {
  // Do not print query text or connection details; the error may contain secrets.
  console.error(
    JSON.stringify({
      level: 'error',
      event: 'database_pool_error',
      name: error.name,
    }),
  );
});
