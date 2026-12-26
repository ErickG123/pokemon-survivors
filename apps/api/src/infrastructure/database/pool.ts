import pg from "pg";
import { loadConfig } from "../../config/env";

const config = loadConfig();

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  connectionTimeoutMillis: 5000,
});
