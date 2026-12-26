import { migrate, pool } from "./db";
try {
  await migrate();
  console.log("Migração aplicada");
} finally {
  await pool.end();
}
