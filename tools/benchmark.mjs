import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
await mkdir("docs/qa", { recursive: true });
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const results = [];
try {
  await page.goto("http://127.0.0.1:5173");
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: "Laboratório" }).click();
  const range = page.getByLabel("Instâncias", { exact: false });
  for (const count of [0, 50, 100, 200, 400]) {
    await range.fill(String(count));
    await page.waitForTimeout(700);
    const timing = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const frames = [];
          let last = performance.now(),
            start = last;
          function tick(t) {
            frames.push(t - last);
            last = t;
            if (t - start < 2000) requestAnimationFrame(tick);
            else {
              frames.sort((a, b) => a - b);
              resolve({
                frames: frames.length,
                p50: frames[Math.floor(frames.length * 0.5)],
                p95: frames[Math.floor(frames.length * 0.95)],
                duration: t - start,
              });
            }
          }
          requestAnimationFrame(tick);
        }),
    );
    results.push({ count, ...timing });
  }
  await range.fill("0");
  await page.screenshot({ path: "docs/qa/lab.png" });
  await writeFile(
    "docs/qa/benchmark.json",
    JSON.stringify(
      {
        date: new Date().toISOString(),
        browser: browser.version(),
        renderer: "Chromium SwiftShader",
        viewport: "1280x720",
        results,
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
