import { expect, type Page } from "@playwright/test";
import { venture } from "../../packages/game-content/src/ventures";
import { nextMark } from "./plan";
import type { Run } from "../../packages/game-core/src/index";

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
  coop?: boolean;
  missionId?: string;
  balls: number;
  events: { tick: number; kind: string; from?: number; type?: string; move?: string }[];
  contract: "research" | "defense";
  guarded?: boolean;
  opened?: string[];
  cast?: number[];
  belts?: Record<number, Record<string, number>>;
  venture?: { id: string; stage: number; lit: string[]; order: string[]; read: string[]; tide?: 0 | 1; turn?: Record<string, number>; want?: Record<string, number> };
  blasts?: { x: number; z: number; r: number }[];
  attempts?: { target: number }[];
  pending: number[];
  shots?: { team: string; x: number; z: number }[];
  world: {
    seed: number;
    pois?: { id: string; kind: string; x: number; z: number }[];
    bounds: number[];
    spawn: { x: number; z: number };
    objective: { x: number; z: number };
    exit: { x: number; z: number };
    anchors?: Record<string, { x: number; z: number }>;
    colliders: { x: number; z: number; r: number; kind: string }[];
    paths?: { points: { x: number; z: number }[]; width: number }[];
  };
  actors: {
    id: number;
    team: "party" | "wild";
    species: number;
    owed?: number;
    gear?: string;
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    skillCd: number;
    move?: string;
    dodgeCd: number;
    boss?: boolean;
    windup: number;
    containedUntil?: number;
    capturable?: boolean;
    conquest?: { maxHp: number };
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

/** Qualidade leve pela tela de opções: dá quadros suficientes às jornadas longas sem GPU. */
export async function lightQuality(page: Page) {
  await page.goto("/");
  await page.locator(`canvas[data-world-ready="forest"]`).waitFor();
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.getByRole("button", { name: "Leve" }).click();
  await page.waitForTimeout(300);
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
  await page.getByRole("button", { name: /Partir para|Ir à praça|Entrar n|Subir a|Descer à/ }).click();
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

/** Entra no jogo com um save importado pela própria tela de configurações, como qualquer jogador faria. */
export async function importSave(page: Page, patch: Record<string, unknown>) {
  const save = {
    version: 1, credits: 0, research: 0, collection: [906, 909, 912], team: [906, 909, 912], history: [], trained: [], tutorial: true, campaignFlags: [], completedMissions: [],
    discoveries: [], lessonsCompleted: [], inventory: {}, achievements: [], rosterMeta: {}, settings: { volume: 0, quality: "low" }, ...patch,
  };
  await page.goto("/");
  await page.locator('canvas[data-world-ready="forest"]').waitFor();
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "qa.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(save)) });
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Voltar à base/ }).click();
}

const gap = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
type Plan = {
  /** Desvia para estes pontos antes do objetivo. */
  visit?: string[];
  /** Captura o primeiro selvagem elegível. */
  capture?: boolean;
  until?: (s: DebugState) => boolean;
  limitMs?: number;
};
/** Joga com teclado, mouse e botões até o relatório ou até a condição. Lê o estado; nunca escreve nele. */
export async function play(page: Page, plan: Plan = {}): Promise<DebugState | null> {
  let held = new Set<string>(),
    lastInteract = 0,
    last: DebugState | null = null;
  const move = async (next: Set<string>) => {
    for (const k of ["KeyW", "KeyA", "KeyS", "KeyD"]) {
      if (next.has(k) && !held.has(k)) await page.keyboard.down(k);
      if (!next.has(k) && held.has(k)) await page.keyboard.up(k);
    }
    held = next;
  };
  const deadline = Date.now() + (plan.limitMs ?? 90000 * slow);
  while (Date.now() < deadline) {
    if (await page.getByRole("heading", { name: /Extração concluída|Equipe derrotada|Expedição encerrada/ }).isVisible()) break;
    if (await page.getByRole("heading", { name: "Escolha uma melhoria" }).isVisible()) {
      await move(new Set());
      await page.evaluate(() => (document.querySelector(".dialog button") as HTMLButtonElement | null)?.click());
      continue;
    }
    const r = await getDebugState(page);
    if (!r || r.phase === "result") {
      await page.waitForTimeout(100);
      continue;
    }
    last = r;
    if (plan.until?.(r)) break;
    const me = r.actors.filter((a) => a.team === "party")[r.active],
      foes = r.actors.filter((a) => a.team === "wild" && a.hp > 0 && (a.containedUntil || 0) <= r.tick).sort((a, b) => gap(a, me) - gap(b, me)),
      foe = foes[0],
      boss = foes.find((a) => a.boss),
      stop = r.world.pois?.find((p) => plan.visit?.includes(p.id) && !r.opened?.includes(p.id));
    const done = r.contract === "research" ? r.progress > 0 : r.defeated >= 5;
    const prey = plan.capture && !r.attempts?.length && !r.pending.length ? foes.find((a) => !a.boss && a.capturable !== false && a.hp <= a.maxHp * 0.7) : undefined;
    // Incursão: a etapa em curso decide o próximo passo. O roteiro vem do conteúdo, como o texto do HUD.
    const stage = venture(r.venture?.id)?.stages[r.venture!.stage],
      mark = nextMark(r as unknown as Run, me),
      lair = stage?.boss && (stage.boss.at === "objective" ? r.world.objective : r.world.anchors![stage.boss.at]),
      special = plan.capture ? foes.find((a) => a.conquest && a.hp <= a.maxHp * a.conquest.maxHp) : undefined;
    const goal = stop || special || mark || (stage && boss) || lair || prey || (done ? r.world.exit : r.contract === "defense" ? foe || r.world.objective : r.guarded && boss ? boss : r.world.objective);
    const near = goal === foe || goal === boss ? 3 : goal === prey || goal === special ? 4 : goal === mark ? 2 : 1.7,
      to = await waypoint(page, goal),
      next = new Set<string>();
    if (r.phase !== "extracting" && gap(me, goal) > near) {
      if (to.x - me.x > 0.4) next.add("KeyD");
      if (to.x - me.x < -0.4) next.add("KeyA");
      if (to.z - me.z > 0.4) next.add("KeyS");
      if (to.z - me.z < -0.4) next.add("KeyW");
    }
    await move(next);
    // Com poucos quadros por segundo, o passo curto evita passar do ponto.
    // Em grupo cada leitura demora mais: todo passo tem duração medida e a tecla nunca fica esquecida.
    if (next.size && (r.coop || gap(me, to) < 2)) {
      await page.waitForTimeout(r.coop ? Math.min(1100, Math.max(160, (gap(me, to) / 5) * 850)) : Math.max(50, (gap(me, to) / 5) * 700));
      await move(new Set());
    }
    if ((prey && gap(me, prey) < 5) || (special && !r.attempts?.length && gap(me, special) < 5)) await page.keyboard.press("KeyR");
    else if (foe && gap(foe, me) < 7) {
      const at = await projectPoint(page, foe.x, foe.z),
        size = page.viewportSize()!;
      if (at.x > 0 && at.x < size.width && at.y > 0 && at.y < size.height) await page.mouse.move(at.x, at.y);
      if (me.skillCd === 0 && !(plan.capture && !r.pending.length && foe.hp < foe.maxHp)) await page.keyboard.press("Digit1");
      if (foes.some((a) => a.windup > 0 && gap(a, me) < 5) || r.shots?.some((s) => s.team === "wild" && gap(s, me) < 4) || r.blasts?.some((b) => gap(b, me) < b.r + 0.4)) await page.keyboard.press("Space");
      const berry = Object.keys(r.belts?.[r.coop ? me.id : 1] || {}).indexOf("oran_berry");
      if (berry >= 0 && me.hp < me.maxHp * 0.6) await page.keyboard.press(["KeyZ", "KeyX", "KeyC", "KeyV"][berry]);
      if (me.hp < me.maxHp * 0.35 && r.swapCd === 0) await page.keyboard.press("KeyE");
    }
    if (gap(me, goal) < 2.6 && goal !== foe && goal !== prey && r.phase !== "extracting" && Date.now() - lastInteract > 500) {
      await page.keyboard.press("KeyF");
      lastInteract = Date.now();
    }
    await page.waitForTimeout(50);
  }
  await move(new Set());
  return last;
}
