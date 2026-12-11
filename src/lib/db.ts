import { Pool } from "pg";

declare global {
  // Reuse the same pool across Next.js dev HMR reloads
  // eslint-disable-next-line no-var
  var __yvrPgPool: Pool | undefined;
}

/**
 * Returns a singleton PostgreSQL connection pool configured for Supabase,
 * or null when DATABASE_URL is not yet configured.
 */
export function getDbPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString || connectionString.includes("[YOUR-DATABASE-PASSWORD]")) {
    return null;
  }

  if (!global.__yvrPgPool) {
    global.__yvrPgPool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 8_000,
    });
  }

  return global.__yvrPgPool;
}
