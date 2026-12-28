import { moveActor } from "./movement";
import { distance, nextId, random, type Actor, type Run } from "./types";

/** Aviso de fissura e de bloco: tempo entre a marca no chão e o impacto. */
const WARNING = 72;
/** Fissuras têm ritmo fixo, e a válvula ligada a elas as cala de vez. */
export function advanceVents(r: Run, party: Actor[]) {
  for (const v of r.world.vents || []) {
    if ((r.tick + v.phase) % v.period || (v.valve && r.opened?.includes(v.valve))) continue;
    if (!party.some((a) => a.hp > 0 && distance(a, v) < 18)) continue;
    (r.blasts ??= []).push({ id: nextId(r), x: v.x, z: v.z, r: v.r, start: r.tick, at: r.tick + WARNING, power: 13, type: "fire" });
  }
}
/** Rajada ativa agora nesta corrente. */
export const gusting = (r: Pick<Run, "tick">, w: { period: number; phase: number }) => (r.tick + w.phase) % w.period < w.period * 0.55;
/** Correntes de vento empurram a equipe; quem está esquivando atravessa. */
export function advanceWinds(r: Run, party: Actor[], dt: number) {
  for (const w of r.world.winds || []) {
    if (!gusting(r, w)) continue;
    for (const a of party)
      if (a.hp > 0 && !(a.dodgeTime || 0) && Math.abs(a.x - w.x) <= w.w / 2 && Math.abs(a.z - w.z) <= w.d / 2) moveActor(r.world, a, { x: w.dx, z: w.dz }, dt);
  }
}
/** Teto instável: de tempos em tempos um bloco cai perto de quem está sob ele, sempre com aviso. */
export function rockfall(r: Run, party: Actor[]) {
  if (!r.world.hazards?.length || r.tick < (r.hazardAt ??= 300)) return;
  r.hazardAt = r.tick + 130 + Math.floor(random(r) * 90);
  for (const a of party) {
    if (a.hp <= 0 || !r.world.hazards.some((h) => distance(a, h) < h.r)) continue;
    const t = random(r) * Math.PI * 2,
      far = random(r) * 1.6;
    (r.blasts ??= []).push({ id: nextId(r), x: a.x + Math.cos(t) * far, z: a.z + Math.sin(t) * far, r: 1.35, start: r.tick, at: r.tick + WARNING, power: 12, type: "rock" });
    if (!r.coop) return;
  }
}
