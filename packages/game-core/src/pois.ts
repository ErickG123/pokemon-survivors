import { lootFor, stash } from "./bag";
import { spawnNormal } from "./encounters";
import { openSpot, walkable } from "./movement";
import { distance, emit, random, tally, type Actor, type Poi, type Run } from "./types";
import { touchVenture } from "./ventures";

export const POI_REACH = 2.2;
export const SAMPLE_XP = 8;
const services = ["lab", "clinic", "supply", "training"];
const devices = ["sign", "lantern", "crystal", "lever", "dial", "valve"];
/** Serviços que só abrem uma tela: no coop a sessão não para, então ficam de fora. */
/** Janela para puxar a linha depois da fisgada. */
const HOOK_TICKS = 55;
/** Ponto utilizável ao alcance. Coleta e baú servem uma vez por saída; serviços, sempre; luzes, quando a etapa pede. */
export function poiNear(r: Run, a: { x: number; z: number }): Poi | undefined {
  const stage = r.venture;
  return r.world.pois
    ?.filter((p) => distance(p, a) <= POI_REACH && !r.opened?.includes(p.id) && (!r.coop || !(services.includes(p.kind) || (p.kind === "dock" && r.world.biome === "base"))) && (!devices.includes(p.kind) || (!!stage && !stage.lit.includes(p.id))))
    .sort((p, q) => distance(p, a) - distance(q, a))[0];
}
/** Porta: leva quem entra e, no jogo local, a equipe toda junto. */
function pass(r: Run, a: Actor, p: Poi) {
  const to = p.to!;
  r.actors.filter((v) => v.team === "party" && (v === a || !r.coop)).forEach((v, i) => {
    const q = openSpot(r.world, { x: to.x + (v === a ? 0 : i % 2 ? 1.1 : -1.1), z: to.z });
    Object.assign(v, { x: q.x, z: q.z });
    delete v.action;
  });
  if (!r.coop) r.trail = [{ ...to }];
  emit(r, { kind: "door", from: a.id, type: p.id, at: { ...to } });
}
const close = (r: Run, p: Poi) => void (r.opened ??= []).push(p.id);
export function usePoi(r: Run, a: Actor, p: Poi) {
  const at = { x: p.x, z: p.z };
  if (p.kind === "dock") {
    // Na base o cais escolhe destino; no porto ele só embarca quem já cumpriu o contrato.
    if (r.world.biome === "base") emit(r, { kind: "service", from: a.id, type: "dock", at });
    else if (!(r.contract === "research" ? r.progress >= 1 : r.defeated >= 5)) emit(r, { kind: "ferry_wait", from: a.id, at });
    return;
  }
  if (services.includes(p.kind)) return emit(r, { kind: "service", from: a.id, type: p.kind, at });
  if (p.kind === "door") return pass(r, a, p);
  if (devices.includes(p.kind)) return touchVenture(r, a, p);
  if (p.kind === "fishing") return fish(r, a, p);
  close(r, p);
  if (p.kind === "sample") {
    r.xp += SAMPLE_XP;
    tally(r, a, "samples");
    emit(r, { kind: "sample", from: a.id, amount: SAMPLE_XP, at });
    // Em um evento, a amostra também é uma leitura.
    if (r.venture) touchVenture(r, a, p);
    return;
  }
  const table = p.kind === "cache" ? (p.id.startsWith("vault") ? "vault" : "cache") : (p.kind as "berry" | "herb" | "ore");
  tally(r, a, p.kind === "cache" ? "caches" : "nodes");
  for (const d of lootFor(r, table, p.id)) {
    stash(r, a, d);
    emit(r, { kind: p.kind === "cache" ? "cache" : "harvest", from: a.id, type: d.item, amount: d.quantity, at });
  }
}
/** Lança, espera a boia afundar e puxa. Puxar cedo ou tarde solta a linha; o ponto continua livre. */
function fish(r: Run, a: Actor, p: Poi) {
  const lines = (r.lines ??= {}),
    line = lines[a.id];
  if (!line) {
    const bite = r.tick + 80 + Math.floor(random(r) * 130);
    lines[a.id] = { poi: p.id, x: a.x, z: a.z, bite, until: bite + HOOK_TICKS };
    return emit(r, { kind: "line", from: a.id, at: { x: p.x, z: p.z } });
  }
  delete lines[a.id];
  if (r.tick < line.bite || r.tick > line.until) return emit(r, { kind: "line_lost", from: a.id, at: { x: p.x, z: p.z } });
  close(r, p);
  tally(r, a, "catches");
  for (const d of lootFor(r, "fishing", p.id)) {
    stash(r, a, d);
    emit(r, { kind: "harvest", from: a.id, type: d.item, amount: d.quantity, at: { x: p.x, z: p.z } });
  }
  // Às vezes algo maior acompanha a linha até a margem, sempre em chão firme.
  if (random(r) < 0.4)
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2,
        q = { x: a.x + Math.cos(t) * 3.2, z: a.z + Math.sin(t) * 3.2 };
      if (walkable(r.world, q) && spawnNormal(r, q, "fishing")) break;
    }
}
export function advanceLines(r: Run) {
  for (const [id, line] of Object.entries(r.lines || {})) {
    const a = r.actors.find((v) => v.id === Number(id));
    if (r.tick === line.bite) emit(r, { kind: "bite", from: Number(id), at: { x: line.x, z: line.z } });
    if (!a || a.hp <= 0 || distance(a, line) > 0.7 || r.tick > line.until) {
      delete r.lines![Number(id)];
      emit(r, { kind: "line_lost", from: Number(id), at: { x: line.x, z: line.z } });
    }
  }
}

const STIR_LIMIT = 3,
  STIR_WAIT = 14 * 60,
  RUSTLE_TICKS = 42;
/** Capim alto: agita à vista e, instantes depois, alguém sai. Limite por área, para atravessar não virar colheita. */
export function advanceGrass(r: Run, walkers: Actor[]) {
  if (r.mode === "training") return;
  for (const g of r.world.grass || [])
    for (const a of walkers) {
      if (a.hp <= 0 || a.state !== "move" || distance(a, g) > g.r) continue;
      const known = ((r.stirred ??= {})[g.id] ??= { n: 0, ready: 0 });
      if (known.n >= STIR_LIMIT || r.tick < known.ready || r.actors.filter((v) => v.team === "wild" && v.hp > 0).length >= 12) continue;
      const t = random(r) * Math.PI * 2,
        p = { x: a.x + Math.cos(t) * 3.6, z: a.z + Math.sin(t) * 3.6 };
      if (distance(p, g) > g.r + 1 || !walkable(r.world, p)) continue;
      known.n++;
      known.ready = r.tick + STIR_WAIT;
      (r.rustles ??= []).push({ ...p, at: r.tick + RUSTLE_TICKS });
      emit(r, { kind: "rustle", from: a.id, at: p });
    }
  r.rustles = r.rustles?.filter((p) => {
    if (r.tick < p.at) return true;
    spawnNormal(r, p, "grass");
    return false;
  });
}
