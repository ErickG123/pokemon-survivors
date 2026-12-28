import { distance, emit, random, type Actor, type Poi, type Run } from "./types";

export const POI_REACH = 2.2;
export const SAMPLE_XP = 8;
const services = ["lab", "clinic", "supply", "training"];
/** Ponto utilizável ao alcance: cada amostra e cada baú serve uma vez por saída; os serviços da base, sempre. */
export function poiNear(r: Run, a: { x: number; z: number }): Poi | undefined {
  return r.world.pois
    ?.filter((p) => distance(p, a) <= POI_REACH && !r.opened?.includes(p.id) && (!r.coop || !services.includes(p.kind)))
    .sort((p, q) => distance(p, a) - distance(q, a))[0];
}
export function usePoi(r: Run, a: Actor, p: Poi) {
  const at = { x: p.x, z: p.z };
  if (services.includes(p.kind)) {
    emit(r, { kind: "service", from: a.id, type: p.kind, at });
    return;
  }
  (r.opened ??= []).push(p.id);
  if (p.kind === "sample") {
    r.xp += SAMPLE_XP;
    emit(r, { kind: "sample", from: a.id, amount: SAMPLE_XP, at });
    return;
  }
  const roll = random(r),
    item = roll < 0.5 ? "capture_orb_plus" : roll < 0.85 ? "field_kit" : "research_tonic";
  r.lootSatchel = { ...r.lootSatchel, [item]: (r.lootSatchel?.[item] || 0) + 1 };
  const own = ((r.lootBy ??= {})[a.id] ??= {});
  own[item] = (own[item] || 0) + 1;
  emit(r, { kind: "cache", from: a.id, type: item, at });
}
