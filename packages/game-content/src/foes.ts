import type { EffectId } from "./effects";
import { species } from "./index";
import { familyOf } from "./moves";
import { playableWorlds } from "./worlds";

/** Como cada espécie luta quando é selvagem. Tempos em segundos, distâncias em metros. */
export type FoeProfile = {
  style: "brawler" | "archer" | "charger" | "guardian";
  type: string;
  damage: number;
  speed: number;
  /** Raio do golpe corpo a corpo, ou distância em que atira ou investe. */
  reach: number;
  windup: number;
  cooldown: number;
  /** Efeito que o golpe pode deixar em quem é atingido. */
  inflicts?: { effect: EffectId; chance: number; seconds?: number };
};
const profiles: Record<number, FoeProfile> = {
  930: { style: "brawler", type: "normal", damage: 8, speed: 2.5, reach: 2.1, windup: 0.65, cooldown: 1.4 },
  906: { style: "charger", type: "grass", damage: 9, speed: 2.9, reach: 5, windup: 0.7, cooldown: 2.4 },
  909: { style: "archer", type: "fire", damage: 9, speed: 2.1, reach: 7, windup: 0.85, cooldown: 2.6 },
  912: { style: "brawler", type: "water", damage: 7, speed: 3.1, reach: 1.9, windup: 0.5, cooldown: 1.1 },
};
const inflicts: Record<string, FoeProfile["inflicts"]> = {
  fire: { effect: "burn", chance: 0.3 }, poison: { effect: "poison", chance: 0.35 }, grass: { effect: "poison", chance: 0.12 }, ice: { effect: "slow", chance: 0.35 }, water: { effect: "slow", chance: 0.15 },
  ghost: { effect: "frail", chance: 0.3 }, electric: { effect: "stun", chance: 0.15 }, dark: { effect: "frail", chance: 0.2 },
};
/** Sem perfil escrito, o estilo sai dos atributos: especial atira, veloz investe, o resto briga de perto. */
const cache = new Map<number, FoeProfile>();
function derive(id: number): FoeProfile {
  const known = cache.get(id);
  if (known) return known;
  const s = species(id),
    type = s?.types[0] || "normal",
    st = s?.stats || { attack: 60, "special-attack": 50, speed: 50, defense: 50 },
    pace = Math.min(1, Math.max(0, (st.speed - 30) / 90)),
    style = st["special-attack"] > st.attack * 1.05 ? "archer" : st.speed >= 75 ? "charger" : "brawler";
  const base = { type, inflicts: inflicts[type] };
  const p: FoeProfile =
    style === "archer" ? { ...base, style, damage: 9, speed: 1.9 + pace * 0.7, reach: 7, windup: 0.85, cooldown: 2.6 }
    : style === "charger" ? { ...base, style, damage: 9, speed: 2.5 + pace * 0.7, reach: 5, windup: 0.7, cooldown: 2.4 }
    : { ...base, style, damage: 8, speed: 2.1 + pace, reach: 2.1, windup: 0.62, cooldown: 1.35 };
  cache.set(id, p);
  return p;
}
export function foeOf(id: number, boss = false): FoeProfile {
  if (!boss) return profiles[familyOf(id)] === undefined || familyOf(id) !== id ? derive(id) : { ...profiles[id], inflicts: inflicts[profiles[id].type] };
  const type = id === 900 ? "normal" : species(id)?.types[0] || "normal";
  return { style: "guardian", type, damage: 16, speed: 2.2, reach: 2.1, windup: 0.65, cooldown: 1.4, inflicts: inflicts[type] };
}
/** Formas mais fortes aguentam mais; o efeito é contido para nenhum selvagem comum virar esponja. */
export const bulkOf = (id: number) => Math.min(1.35, Math.max(0.8, 0.85 + ((species(id)?.total || 400) - 300) / 600));

/** O risco mostrado na região é o mesmo que endurece os selvagens. */
export const riskOf = (layout?: string) => playableWorlds.find((w) => w.layout === layout)?.risk || 1;
export const foeScale = (risk: number) => ({ hp: 1 + 0.25 * (risk - 1), damage: 1 + 0.12 * (risk - 1) });
