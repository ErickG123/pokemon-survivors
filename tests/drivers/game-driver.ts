import { expect, type Page } from "@playwright/test";

/** Multiplicador de prazos para máquinas sem GPU: QA_SLOW=4 pnpm test:e2e. Não altera nenhuma asserção. */
export const slow = Math.max(1, Number(process.env.QA_SLOW || 1));

export type DebugState = {
  tick: number;
  phase: "active" | "extracting" | "result";
  progress: number;
  defeated: number;
  active: number;
  swapCd: number;
  mode?: string;
  missionId?: string;
  balls: number;
  events: { tick: number; kind: string; from?: number; type?: string; move?: string }[];
  world: {
    seed: number;
    bounds: number[];
    spawn: { x: number; z: number };
    objective: { x: number; z: number };
    exit: { x: number; z: number };
    colliders: { x: number; z: number; r: number; kind: string }[];
    paths?: { points: { x: number; z: number }[]; width: number }[];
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
    move?: string;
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
  await page.getByRole("button", { name: /Entrar na floresta|Partir para/ }).click();
  await expect(page.getByLabel("Barra de ações")).toBeVisible();
}

/** Segura a tecla até o estado do jogo confirmar o efeito; independe do FPS. */
export async function holdUntil(
  page: Page,
  key: string,
  seen: (s: DebugState) => boolean,
) {
  await page.keyboard.down(key);
  await expect
    .poll(async () => seen((await getDebugState(page))!), {
      intervals: [30],
      timeout: 8000 * slow,
    })
    .toBe(true);
  await page.keyboard.up(key);
}

/** Para onde um jogador andaria agora: rota do próprio núcleo, somente leitura. */
export const waypoint = (page: Page, to: { x: number; z: number }) =>
  page.evaluate((goal) => window.__expeditionsDebug!.waypoint(goal), to);

/** Abandona pela pausa, como um jogador, e volta à base. */
export async function abandon(page: Page) {
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Abandonar e ver resultado" }).click();
  await page.getByRole("button", { name: /Voltar à base/ }).click();
}
