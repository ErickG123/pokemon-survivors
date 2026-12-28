import { test, expect } from "@playwright/test";
test("dois clientes entram em uma sessão autoritativa", async ({ browser }) => {
  const a = await browser.newContext(),
    b = await browser.newContext();
  const p = await a.newPage(),
    q = await b.newPage();
  const suffix = Date.now().toString(36);
  try {
    for (const [page, name] of [
      [p, "qa_a_" + suffix],
      [q, "qa_b_" + suffix],
    ] as const) {
      await page.goto("/");
      await page.getByRole("button", { name: "Cooperação" }).click();
      await page.getByLabel("Nome", { exact: true }).fill(name);
      await page
        .getByLabel("Senha", { exact: true })
        .fill("test-password-12345");
      await page.getByRole("button", { name: "Criar conta" }).click();
      await expect(
        page.getByRole("button", { name: "Criar sala" }),
      ).toBeVisible();
    }
    // O anfitrião escolhe outra região; os dois clientes precisam carregar esse mapa.
    await p.getByLabel("Região").selectOption("forest-12347");
    await expect(p.getByLabel("Região").locator('option[value="coast"]')).toBeDisabled();
    await p.getByRole("button", { name: "Criar sala" }).click();
    await expect(p.getByText(/Sala [A-F0-9]{10}/)).toBeVisible();
    const code = (await p.getByText(/Sala [A-F0-9]{10}/).innerText()).split(
      " ",
    )[1];
    await q.getByLabel("Código").fill(code);
    await q.getByRole("button", { name: "Entrar por código" }).click();
    for (const page of [p, q]) {
      await expect(page.getByText(/Sala [A-F0-9]{10}/)).toBeVisible();
      await page.getByRole("button", { name: "Confirmar prontidão" }).click();
    }
    await expect(p.getByText("Online", { exact: false }).first()).toBeVisible();
    await p.getByRole("button", { name: "Iniciar sessão" }).click();
    for (const page of [p, q])
    {
      await expect(page.getByText("Pesquisa nos campos do sul")).toBeVisible();
      await expect(page.locator('canvas[data-world-ready="forest-12347"]')).toBeVisible();
    }
    await p.keyboard.down("KeyW");
    await q.keyboard.down("KeyD");
    await p.waitForTimeout(500);
    await p.keyboard.up("KeyW");
    await q.keyboard.up("KeyD");
    await p.screenshot({ path: "docs/qa/coop.png" });
  } finally {
    await a.close();
    await b.close();
  }
});
