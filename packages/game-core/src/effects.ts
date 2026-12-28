import { bossImmune, effects, type EffectId } from "../../game-content/src/effects";
import { gearOf } from "../../game-content/src/items";
import { emit, type Actor, type Run } from "./types";

const active = (a: Actor, id: EffectId) => a.effects?.find((e) => e.id === id);
export const hasEffect = (a: Actor, id: EffectId) => !!active(a, id);
/** Produto dos multiplicadores ativos: equipamento e efeitos. Nada é somado ao ator: sem eles, volta sozinho a 1. */
export function modOf(a: Actor, key: "speed" | "taken" | "dealt" | "recharge") {
  let m = gearOf(a.gear)?.[key] ?? 1;
  for (const e of a.effects || []) {
    const v = effects[e.id][key];
    if (v !== undefined) m *= v ** e.stacks;
  }
  // Chefe perde só metade do passo com lentidão.
  return a.boss && key === "speed" && m < 1 ? (1 + m) / 2 : m;
}
export const stunned = (a: Actor) => hasEffect(a, "stun");

/** Aplica ou renova. Devolve falso quando o alvo é imune, e isso também é avisado. */
export function applyEffect(r: Run, a: Actor, id: EffectId, source?: number, seconds = effects[id].seconds) {
  const d = effects[id],
    at = { x: a.x, z: a.z };
  if (a.hp <= 0) return false;
  if ((a.boss && bossImmune.includes(id)) || (a.immune?.[id] || 0) > r.tick) {
    emit(r, { kind: "immune", to: a.id, type: id, at });
    return false;
  }
  const until = r.tick + Math.round(seconds * 60 * (d.good ? 1 : (gearOf(a.gear)?.ailment ?? 1))),
    had = active(a, id);
  if (had) {
    had.until = Math.max(had.until, until);
    had.stacks = Math.min(d.stacks, had.stacks + 1);
    if (source !== undefined) had.source = source;
  } else (a.effects ??= []).push({ id, until, next: r.tick + 60, stacks: 1, ...(source !== undefined ? { source } : {}) });
  emit(r, { kind: "status", to: a.id, type: id, at });
  return true;
}
export function clearEffects(r: Run, a: Actor, ids: EffectId[]) {
  const gone = (a.effects || []).filter((e) => ids.includes(e.id));
  if (!gone.length) return 0;
  a.effects = a.effects!.filter((e) => !ids.includes(e.id));
  for (const e of gone) emit(r, { kind: "cleanse", to: a.id, type: e.id, at: { x: a.x, z: a.z } });
  return gone.length;
}
/** Equipamento que cura devagar quem está abaixo da metade da vida. */
export function advanceGear(r: Run, a: Actor) {
  const every = gearOf(a.gear)?.mendEvery;
  if (!every || a.hp <= 0 || a.hp >= a.maxHp / 2 || r.tick % (every * 60)) return;
  a.hp++;
}
/** Uma vez por tick: pulsos no segundo cheio e fim exato na duração. */
export function advanceEffects(r: Run, a: Actor, wound: (a: Actor, amount: number, effect: EffectId, source?: number) => void) {
  if (!a.effects?.length) return;
  if (a.hp <= 0) {
    a.effects = [];
    return;
  }
  // Contido na esfera, o tempo do efeito também para.
  if ((a.containedUntil || 0) > r.tick) {
    for (const e of a.effects) {
      e.until++;
      e.next++;
    }
    return;
  }
  for (const e of [...a.effects]) {
    const d = effects[e.id];
    if (d.perSecond && r.tick >= e.next && e.next <= e.until) {
      e.next += 60;
      const amount = d.perSecond * e.stacks;
      if (amount > 0) {
        const healed = Math.min(amount, a.maxHp - a.hp);
        a.hp += healed;
        if (healed) emit(r, { kind: "mend", to: a.id, amount: healed, at: { x: a.x, z: a.z } });
      } else wound(a, -amount, e.id, e.source);
      if (a.hp <= 0) return;
    }
    if (r.tick >= e.until) {
      a.effects = a.effects.filter((x) => x !== e);
      if (d.immunity) (a.immune ??= {})[e.id] = r.tick + d.immunity * 60;
      emit(r, { kind: "fade", to: a.id, type: e.id, at: { x: a.x, z: a.z } });
    }
  }
}
