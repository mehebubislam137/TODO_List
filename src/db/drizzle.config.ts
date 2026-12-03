import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

function withSupabaseSsl(url: string): string {
  if (
    url.includes('localhost') ||
    url.includes('127.0.0.1') ||
    url.includes('sslmode=')
  ) {
    return url;
  }
  return url.includes('?') ? `${url}&sslmode=require` : `${url}?sslmode=require`;
}

const databaseUrl = process.env.DATABASE_URL?.trim();

function buildDbCredentials() {
  if (databaseUrl) {
    return { url: withSupabaseSsl(databaseUrl) };
  }

  const sqlHost = process.env.SQL_HOST;
  const sqlDbName = process.env.SQL_DB_NAME;
  const user = process.env.SQL_ADMIN_USER;
  const password = process.env.SQL_ADMIN_PASSWORD;

  if (!sqlHost || !sqlDbName || !user || !password) {
    throw new Error(
      'Set DATABASE_URL (for Supabase PostgreSQL) or SQL_HOST, SQL_DB_NAME, SQL_ADMIN_USER, and SQL_ADMIN_PASSWORD in environment variables.'
    );
  }

  const isLocalHost =
    sqlHost.includes('localhost') || sqlHost.includes('127.0.0.1');

  console.log(`Using user: ${user} to connect to database.`);
  return {
    host: sqlHost,
    user,
    password,
    database: sqlDbName,
    ssl: isLocalHost ? (false as const) : ('require' as const),
  };
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: buildDbCredentials(),
  verbose: true,
});
