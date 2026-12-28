import { item } from "../../game-content/src/items";
import { rollLoot, type Drop, type LootSource } from "../../game-content/src/loot";
import { applyEffect, clearEffects, hasEffect } from "./effects";
import { emit, ownerOf, tally, type Actor, type Run } from "./types";

/** Sorteio próprio de cada fonte: mesma saída e mesma fonte dão sempre o mesmo resultado, em qualquer ordem. */
export function lootRoll(r: Run, source: string) {
  let h = (r.lootSeed ?? r.world.seed) >>> 0;
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 16777619) >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const lootFor = (r: Run, table: LootSource, source: string): Drop[] => rollLoot(table, r.world.biome || "", lootRoll(r, source));

/** Guarda na bolsa pendente de quem pegou. Só vira estoque se a equipe extrair. */
export function stash(r: Run, a: Actor, d: Drop) {
  r.lootSatchel = { ...r.lootSatchel, [d.item]: (r.lootSatchel?.[d.item] || 0) + d.quantity };
  const own = ((r.lootBy ??= {})[ownerOf(r, a)] ??= {});
  own[d.item] = (own[d.item] || 0) + d.quantity;
}
/** Espaços da barra de itens: o que foi levado e o que se achou, na ordem em que apareceu. */
export const BELT_SLOTS = 4;
export function beltOf(r: Run, a: { id: number }): { item: string; quantity: number }[] {
  const id = ownerOf(r, a),
    carried = r.belts?.[id] || {},
    found = r.lootBy?.[id] || {};
  const all = [...new Set([...Object.keys(carried), ...Object.keys(found)])].filter((k) => item(k)?.use).map((k) => ({ item: k, quantity: (carried[k] || 0) + (found[k] || 0) }));
  // Espaço vazio só cede lugar quando há tipos demais: a tecla não muda de item no meio da luta.
  return (all.length > BELT_SLOTS ? all.filter((v) => v.quantity > 0) : all).slice(0, BELT_SLOTS);
}
/** Motivo da recusa, igual para a tela e para o núcleo. */
export function useProblem(r: Run, a: Actor, id: string): string | undefined {
  const use = item(id)?.use;
  if (!use || !(beltOf(r, a).find((s) => s.item === id)?.quantity)) return "sem_item";
  if (a.hp <= 0 || (a.useCd || 0) > 0) return "recarga";
  if (use.heal && a.hp >= a.maxHp) return "vida_cheia";
  if (use.cleanse && !use.cleanse.some((e) => hasEffect(a, e))) return "sem_efeito";
}
export function useItem(r: Run, a: Actor, id: string) {
  const at = { x: a.x, z: a.z },
    why = useProblem(r, a, id);
  if (why) {
    emit(r, { kind: "use_reject", from: a.id, type: why, at });
    return;
  }
  const use = item(id)!.use!,
    own = ownerOf(r, a),
    belt = r.belts?.[own];
  if (belt?.[id]) belt[id]--;
  else {
    r.lootBy![own][id]--;
    r.lootSatchel![id]--;
  }
  a.useCd = 1.5;
  tally(r, a, "consumed");
  let amount = 0;
  if (use.heal) a.hp += amount = Math.min(use.heal, a.maxHp - a.hp);
  if (use.cleanse) clearEffects(r, a, use.cleanse);
  if (use.effect) applyEffect(r, a, use.effect, a.id);
  emit(r, { kind: "use", from: a.id, to: a.id, type: id, amount, at });
}
/** O que volta para a base na extração: coletas e o que foi levado e não se usou. */
export function takeHome(r: Run, id = 1): Record<string, number> {
  const out: Record<string, number> = {};
  for (const bag of [r.belts?.[id], r.lootBy?.[id]]) for (const [k, n] of Object.entries(bag || {})) if (n > 0) out[k] = (out[k] || 0) + n;
  return out;
}
/** Fatos de um participante, para o resultado. */
export const factsOf = (r: Run, id = 1) => ({ seen: { ...r.sightings?.[id] }, evolved: [...(r.evolved || [])], stats: { ...r.facts?.[id] } });
