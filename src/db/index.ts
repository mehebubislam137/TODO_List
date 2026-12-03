import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env.DATABASE_URL?.trim();
    const sqlHost = process.env.SQL_HOST?.trim();
    const isLocalHost = (hostOrUrl?: string) =>
      !hostOrUrl ||
      hostOrUrl.includes('localhost') ||
      hostOrUrl.includes('127.0.0.1');

    global._postgresPool = new Pool(
      databaseUrl
        ? {
            connectionString: databaseUrl,
            ssl: isLocalHost(databaseUrl) ? false : { rejectUnauthorized: false },
            max: 10,
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 15000,
            keepAlive: true,
          }
        : {
            host: sqlHost,
            port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
            user: process.env.SQL_USER,
            password: process.env.SQL_PASSWORD,
            database: process.env.SQL_DB_NAME,
            ssl: isLocalHost(sqlHost) ? false : { rejectUnauthorized: false },
            max: 10,
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 15000,
            keepAlive: true,
          }
    );

    // Gracefully absorb idle client disconnections from Supabase PgBouncer / pooler
    // so recycled idle sockets do not flood error logs or crash the process.
    global._postgresPool.on('error', (err: Error) => {
      if (
        err?.message?.includes('Connection terminated unexpectedly') ||
        err?.message?.includes('terminating connection')
      ) {
        return;
      }
      console.warn('SQL pool idle client notice:', err.message);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = drizzle(pool, { schema });
