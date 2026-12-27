import { defineConfig } from "@playwright/test";

// QA_SLOW amplia prazos e desliga vídeo/trace em máquinas sem GPU; as asserções são as mesmas.
const slow = Math.max(1, Number(process.env.QA_SLOW || 1));

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60000 * slow,
  workers: 1,
  fullyParallel: false,
  reporter: [
    ["list"],
    ["html", { outputFolder: "tests/reports/html", open: "never" }],
    ["junit", { outputFile: "tests/reports/junit.xml" }],
  ],
  use: {
    baseURL: "http://127.0.0.1:5173",
    viewport: { width: 1280, height: 720 },
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-webgl"] },
    trace: slow > 1 ? "off" : "retain-on-failure",
    screenshot: "only-on-failure",
    video: slow > 1 ? "off" : "retain-on-failure",
  },
  webServer: [
    {
      command: "pnpm dev",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: true,
      timeout: 60000,
    },
    {
      command: "pnpm api:dev",
      url: "http://127.0.0.1:3174/health",
      reuseExistingServer: true,
      timeout: 60000,
    },
  ],
});
