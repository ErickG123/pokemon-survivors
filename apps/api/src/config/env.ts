export type ApiConfig = {
  host: string;
  port: number;
  databaseUrl: string;
  allowedOrigins: Set<string>;
  isProduction: boolean;
  rateLimitMax: number;
  rateLimitWindow: string;
};

export function loadConfig(): ApiConfig {
  return {
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT || 3174),
    databaseUrl:
      process.env.DATABASE_URL ||
      "postgres://postgres:expeditions_dev@127.0.0.1:55432/expeditions",
    allowedOrigins: new Set(
      (
        process.env.ALLOWED_ORIGINS ||
        "http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:3174"
      )
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
    isProduction: process.env.NODE_ENV === "production",
    rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 120),
    rateLimitWindow: process.env.RATE_LIMIT_WINDOW || "1 minute",
  };
}
