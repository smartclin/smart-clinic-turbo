import type { NodePgDatabase } from 'drizzle-orm/node-postgres'; // Use NodePgDatabase type
import { drizzle } from 'drizzle-orm/node-postgres'; // Change to node-postgres driver
import { Pool } from 'pg'; // Use the standard 'pg' Pool client
import * as schema from './schema'; // Centralized schema import

// Note on Redis: The Redis client initialization has been removed from this file,
// as database connection configuration should be separate from caching client setup.

// Global variables to persist the client (Pool) and database instance across hot reloads in development
declare global {
  var drizzleDb: NodePgDatabase<typeof schema> | undefined; // Updated Drizzle type
  var pgClient: Pool | undefined; // Updated client type to Pool
}

let db: NodePgDatabase<typeof schema>; // Updated Drizzle type

// --- Development (local/non-production) ---
if (process.env.NODE_ENV !== 'production') {
  // Use global memoization to prevent connection leaks on hot reload.

  // 1. Create and memoize the PostgreSQL Pool client only once
  if (!global.pgClient) {
    global.pgClient = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 2, // Keep connection limit low for development to avoid issues
    });
  }

  // 2. Create and memoize Drizzle instance, passing the Pool
  if (!global.drizzleDb) {
    global.drizzleDb = drizzle(global.pgClient, { schema });
  }

  // 3. Assign the memoized instance
  db = global.drizzleDb;

  // --- Production ---
} else {
  // Production: Use a fresh Pool instance.
  // The Pool handles connection pooling and reuse efficiently in production.
  const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // Assign the production instance to the exported 'db' variable
  db = drizzle(pgPool, { schema });
}

export default db;
export { db };
