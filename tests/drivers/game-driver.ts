import { expect, type Page } from "@playwright/test";

export type DebugState = {
  tick: number;
  phase: "active" | "extracting" | "result";
  progress: number;
  defeated: number;
  active: number;
  swapCd: number;
  mode?: string;
  missionId?: string;
  world: {
    seed: number;
    bounds: number[];
    spawn: { x: number; z: number };
    objective: { x: number; z: number };
    exit: { x: number; z: number };
    colliders: { x: number; z: number; r: number; kind: string }[];
  };
  actors: {
    id: number;
    team: "party" | "wild";
    species: number;
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    skillCd: number;
    dodgeCd: number;
    boss?: boolean;
    capturable?: boolean;
  }[];
  result?: {
    id: string;
    outcome: "success" | "defeat" | "abandon";
    credits: number;
    research: number;
    captured: number[];
  };
};

export function attachErrorCollector(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  return errors;
}

export async function getDebugState(page: Page): Promise<DebugState | null> {
  return page.evaluate(
    () => (window as unknown as { __expeditionsDebug?: { state: () => DebugState | null } }).__expeditionsDebug?.state() ?? null,
  );
}

export async function projectPoint(
  page: Page,
  x: number,
  z: number,
): Promise<{ x: number; y: number }> {
  return page.evaluate(
    (pt) =>
      (
        window as unknown as {
          __expeditionsDebug: { project: (x: number, z: number) => { x: number; y: number } };
        }
      ).__expeditionsDebug.project(pt.x, pt.z),
    { x, z },
  );
}

export async function openPreparation(page: Page) {
  await page.goto("/");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
}

export async function startExpedition(
  page: Page,
  options?: { region?: string; mode?: string; contract?: string; addMember?: string },
) {
  await page.goto("/");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Iniciar expedição" }).click();
  if (options?.region) {
    await page.getByRole("button", { name: new RegExp(options.region) }).click();
  }
  if (options?.mode) {
    await page.getByRole("button", { name: new RegExp(options.mode) }).click();
  }
  if (options?.contract) {
    await page.getByRole("button", { name: new RegExp(options.contract) }).click();
  }
  if (options?.addMember) {
    await page.getByRole("button", { name: options.addMember }).click();
  }
  await page.getByRole("button", { name: /Entrar na floresta/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
}
