import { venture, type Stage, type Venture } from "../../game-content/src/ventures";
import { lootFor, stash } from "./bag";
import { spawnBoss, spawnPack } from "./encounters";
import { syncGates } from "./gates";
import { openSpot } from "./movement";
import { distance, emit, random, type Actor, type Point, type Poi, type Run } from "./types";

export const ventureOf = (r: Run): Venture | undefined => venture(r.venture?.id);
export const stageOf = (r: Run): Stage | undefined => ventureOf(r)?.stages[r.venture!.stage];
export const ventureDone = (r: Run) => !r.venture || r.venture.stage >= (ventureOf(r)?.stages.length || 0);
const anchor = (r: Run, id: string): Point => (id === "objective" ? r.world.objective : r.world.anchors?.[id]) || r.world.objective;

/** Vira a maré: umas passagens secam, outras enchem. Ninguém fica preso dentro da água que sobe. */
function turnTide(r: Run, a: Actor, at: Point) {
  const v = r.venture!;
  v.tide = v.tide ? 0 : 1;
  syncGates(r);
  for (const g of r.world.gates || [])
    if (g.tide === v.tide)
      for (const b of r.actors) if (b.hp > 0 && Math.abs(b.x - g.x) < (g.axis ? g.d : g.w) / 2 + 0.8 && Math.abs(b.z - g.z) < (g.axis ? g.w : g.d) / 2 + 0.8) Object.assign(b, openSpot(r.world, { x: b.x, z: b.z }));
  emit(r, { kind: "tide", from: a.id, amount: v.tide, at });
}

export function beginVenture(r: Run, id: string) {
  const v = venture(id)!;
  const lanterns = v.stages.find((s) => s.kind === "sequence")?.targets || [],
    order = [...lanterns];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random(r) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  r.venture = { id, stage: 0, lit: [], order, read: [], rally: 1 };
  if (r.world.gates?.some((g) => g.tide !== undefined)) r.venture.tide = 0;
  const dials = v.stages.find((s) => s.kind === "align")?.targets;
  if (dials) {
    r.venture.want = Object.fromEntries(dials.map((d) => [d, Math.floor(random(r) * 4)]));
    // Nenhum disco começa na posição certa.
    r.venture.turn = Object.fromEntries(dials.map((d) => [d, (r.venture!.want![d] + 1 + Math.floor(random(r) * 3)) % 4]));
  }
  syncGates(r);
  enter(r);
}
function enter(r: Run) {
  for (const p of stageOf(r)?.packs || []) spawnPack(r, p.species, anchor(r, p.at), p.n || 1);
}
function complete(r: Run) {
  const v = r.venture!,
    stage = stageOf(r)!;
  if (stage.opens) {
    (r.opened ??= []).push(stage.opens);
    syncGates(r);
    const g = r.world.gates?.find((x) => x.id === stage.opens);
    if (g) {
      v.checkpoint = openSpot(r.world, { x: g.x, z: g.z + 2.5 });
      emit(r, { kind: "gate", type: g.id, at: { x: g.x, z: g.z } });
    }
  }
  v.stage++;
  v.lit = [];
  delete v.deadline;
  emit(r, { kind: "stage", amount: v.stage, at: stage.targets ? undefined : r.world.objective });
  enter(r);
}

const REST_TICKS = 18;
export function touchVenture(r: Run, a: Actor, p: Poi) {
  const v = r.venture!,
    stage = stageOf(r),
    at = { x: p.x, z: p.z };
  if (p.kind === "sign" && !v.read.includes(p.id)) v.read.push(p.id);
  // Um toque por vez: em grupo, quatro mãos no mesmo disco dariam uma volta inteira sem sair do lugar.
  if (p.kind === "lever" || p.kind === "dial") {
    if (r.tick < (v.rest?.[p.id] || 0)) return;
    (v.rest ??= {})[p.id] = r.tick + REST_TICKS;
  }
  if (p.kind === "lever") return turnTide(r, a, at);
  if (!stage?.targets?.includes(p.id)) return emit(r, { kind: p.kind === "sign" ? "sign" : "dormant", from: a.id, type: p.id, at });
  if (stage.kind === "sequence" && v.order[v.lit.length] !== p.id) {
    v.lit = [];
    emit(r, { kind: "mislit", from: a.id, type: p.id, at });
    // Um visitante por erro, e nunca mais que dois à espera.
    if (r.actors.filter((x) => x.team === "wild" && x.hp > 0).length < 2) spawnPack(r, 607, at, 1);
    return;
  }
  if (stage.kind === "align") {
    v.turn![p.id] = (v.turn![p.id] + 1) % 4;
    emit(r, { kind: "turn", from: a.id, type: p.id, amount: v.turn![p.id], at });
    if (stage.targets.every((t) => v.turn![t] === v.want![t])) complete(r);
    return;
  }
  if (p.kind === "valve") (r.opened ??= []).push(p.id);
  v.lit.push(p.id);
  emit(r, { kind: p.kind === "sign" || p.kind === "sample" ? "sign" : "lit", from: a.id, type: p.id, at });
  if (stage.kind === "resonance") v.deadline ??= r.tick + stage.seconds! * 60;
  if (v.lit.length === stage.targets.length) complete(r);
}

/** Prazo da ressonância, chegada e queda do chefe. */
export function advanceVenture(r: Run, party: Actor[]) {
  const v = r.venture,
    stage = v && stageOf(r);
  if (!v || !stage) return;
  if (v.deadline && r.tick >= v.deadline) {
    v.lit = [];
    delete v.deadline;
    emit(r, { kind: "hushed" });
  }
  if (stage.kind !== "boss") return;
  const at = anchor(r, stage.boss!.at);
  if (v.boss === undefined) {
    // O chefe só desperta quando alguém entra na sala dele.
    if (!party.some((a) => a.hp > 0 && distance(a, at) < 9.5)) return;
    const boss = spawnBoss(r, stage.boss!.species, at, ventureOf(r)?.capture);
    if (boss) {
      v.boss = boss.id;
      emit(r, { kind: "boss", from: boss.id, at });
    }
    return;
  }
  const boss = r.actors.find((a) => a.id === v.boss);
  if (boss && boss.hp > 0) return;
  complete(r);
}
/** Equipe caída: recomeça uma vez do último portão, com 60% da vida. O que se abriu continua aberto. */
export function rally(r: Run, party: Actor[]) {
  const v = r.venture;
  if (!v?.checkpoint || v.rally <= 0) return false;
  v.rally--;
  party.forEach((a, i) => {
    const p = openSpot(r.world, { x: v.checkpoint!.x + (i - 1) * 1.2, z: v.checkpoint!.z });
    Object.assign(a, { x: p.x, z: p.z, hp: Math.round(a.maxHp * 0.6), state: "idle", invulnerable: 2, effects: [] });
    delete a.action;
  });
  for (const a of r.actors) if (a.team === "wild" && a.mind) Object.assign(a.mind, { mode: "return", way: undefined });
  r.shots = [];
  r.blasts = [];
  r.active = 0;
  emit(r, { kind: "rally", at: { ...v.checkpoint } });
  return true;
}
/** Recompensa repetível, sorteada na conclusão. A única da primeira vez é do perfil, não da saída. */
export function rewardVenture(r: Run, party: Actor[]) {
  if (!r.venture || !ventureDone(r)) return;
  for (const a of r.coop ? party : party.slice(0, 1)) for (const d of lootFor(r, "vault", "venture-" + a.id)) stash(r, a, d);
}
