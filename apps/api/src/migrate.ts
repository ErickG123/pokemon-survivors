import { migrate } from "./infrastructure/database/migrate";
import { pool } from "./infrastructure/database/pool";

try {
  await migrate();
  console.log("Migração aplicada");
} finally {
  await pool.end();
}
