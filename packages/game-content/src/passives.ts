import { familyOf } from "./moves";

/** Passivas são modificadores lidos pelo núcleo. O texto é montado com os mesmos números que o combate usa. */
export type Passive = {
  id: string;
  title: string;
  /** Multiplica a velocidade de caminhada. */
  speed?: number;
  /** Alcance extra das técnicas deste tipo. */
  reach?: { type: string; meters: number };
  /** Multiplica a duração da queimadura aplicada. */
  burn?: number;
  /** Multiplica a recarga das técnicas deste tipo. */
  recharge?: { type: string; factor: number };
  /** Multiplica o dano recebido. */
  taken?: number;
  /** Multiplica o dano causado com metade da vida ou menos. */
  fury?: number;
  /** Ao acertar a técnica, cura o aliado mais ferido; no máximo uma vez a cada `seconds`. */
  mend?: { amount: number; seconds: number };
};
const passives: Record<number, Passive> = {
  906: { id: "passo-agil", title: "Passo Ágil", speed: 1.1, reach: { type: "grass", meters: 1 } },
  909: { id: "chama-persistente", title: "Chama Persistente", burn: 2 },
  912: { id: "cadencia-fluida", title: "Cadência Fluida", recharge: { type: "water", factor: 0.8 } },
  900: { id: "carapaca-guardiao", title: "Carapaça de Guardião", taken: 0.75, fury: 1.2 },
  930: { id: "ramo-sereno", title: "Ramo Sereno", mend: { amount: 6, seconds: 3 } },
};
const fallback: Passive = { id: "adaptacao-campo", title: "Adaptação de Campo", taken: 0.9 };
export const passiveOf = (id: number): Passive => passives[familyOf(id)] || fallback;

const typeName: Record<string, string> = { grass: "planta", water: "água", fire: "fogo" };
const pct = (v: number) => Math.round(Math.abs(v - 1) * 100) + "%";
export function passiveText(p: Passive): string {
  return [
    p.speed && `Anda ${pct(p.speed)} mais rápido`,
    p.reach && `técnicas de ${typeName[p.reach.type]} alcançam ${p.reach.meters} m a mais`,
    p.burn && `Queimaduras que causa duram ${p.burn} vezes mais`,
    p.recharge && `Técnicas de ${typeName[p.recharge.type]} recarregam ${pct(p.recharge.factor)} mais rápido`,
    p.taken && `Recebe ${pct(p.taken)} menos dano`,
    p.fury && `causa ${pct(p.fury)} mais dano com metade da vida ou menos`,
    p.mend && `Ao acertar a técnica, cura ${p.mend.amount} de vida do aliado mais ferido (a cada ${p.mend.seconds} s)`,
  ].filter(Boolean).join("; ") + ".";
}
