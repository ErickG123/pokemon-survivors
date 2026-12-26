import { buildApp } from "./app";
import { loadConfig } from "./config/env";

const config = loadConfig();
const app = await buildApp();

try {
  await app.listen({
    host: config.host,
    port: config.port,
  });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    void app.close();
  });
}
