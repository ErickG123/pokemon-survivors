import { buildApp } from "./app";
const app = await buildApp();
try {
  await app.listen({
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT || 3174),
  });
} catch (e) {
  app.log.error(e);
  process.exit(1);
}
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () => {
    void app.close();
  });
