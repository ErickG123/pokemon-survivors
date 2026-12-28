import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const base = process.env.STAGING_URL || "http://localhost:8080";
const browser = await chromium.launch({
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  for (const path of ["/health", "/ready"]) {
    const res = await page.request.get(base + path);
    if (!res.ok()) throw Error(path + " " + res.status());
  }
  await page.goto(base);
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  await page.getByRole("button", { name: /Partir para a Floresta/ }).click();
  await page.getByText("Pesquisa na floresta").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("heading", { name: "Pausa" }).waitFor();
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
  await page.getByRole("heading", { name: "Expedição encerrada" }).waitFor();
  await page.getByRole("button", { name: "Voltar à base" }).click();
  await page.getByRole("button", { name: "Cooperação" }).click();
  await page
    .getByLabel("Nome", { exact: true })
    .fill("smoke_" + Date.now().toString(36));
  await page
    .getByLabel("Senha", { exact: true })
    .fill("staging-smoke-password");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await page.getByRole("button", { name: "Criar sala" }).click();
  await page.getByText(/Sala [A-F0-9]{10}/).waitFor();
  if (errors.length) throw Error(errors.join(";"));
  await writeFile(
    "docs/qa/staging-smoke.json",
    JSON.stringify(
      {
        date: new Date().toISOString(),
        base,
        health: "PASS",
        ready: "PASS",
        productionBrowser: "PASS",
        errors,
      },
      null,
      2,
    ),
  );
  console.log("Staging web e API verificados.");
} finally {
  await browser.close();
}
