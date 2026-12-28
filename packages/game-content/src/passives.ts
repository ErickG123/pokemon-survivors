import { species } from "./index";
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
/** Demais linhas: a passiva vem do tipo principal. */
const byType: Record<string, Passive> = {
  normal: { id: "adaptacao-campo", title: "Adaptação de Campo", taken: 0.9 },
  grass: { id: "seiva", title: "Seiva", mend: { amount: 5, seconds: 3 } },
  fire: { id: "brasa-interna", title: "Brasa Interna", burn: 1.5 },
  water: { id: "correnteza", title: "Correnteza", recharge: { type: "water", factor: 0.85 } },
  electric: { id: "carga-rapida", title: "Carga Rápida", recharge: { type: "electric", factor: 0.8 } },
  ice: { id: "pele-gelida", title: "Pele Gélida", taken: 0.88 },
  fighting: { id: "ultimo-folego", title: "Último Fôlego", fury: 1.3 },
  poison: { id: "couro-toxico", title: "Couro Tóxico", taken: 0.92, reach: { type: "poison", meters: 1 } },
  ground: { id: "pes-firmes", title: "Pés Firmes", taken: 0.86 },
  flying: { id: "vento-costas", title: "Vento nas Costas", speed: 1.14 },
  psychic: { id: "mente-ampla", title: "Mente Ampla", reach: { type: "psychic", meters: 1.5 } },
  bug: { id: "enxame", title: "Enxame", fury: 1.2, speed: 1.05 },
  rock: { id: "casca-rocha", title: "Casca de Rocha", taken: 0.82, speed: 0.95 },
  ghost: { id: "passo-veu", title: "Passo do Véu", speed: 1.08, reach: { type: "ghost", meters: 1 } },
  dragon: { id: "sangue-antigo", title: "Sangue Antigo", fury: 1.25, taken: 0.95 },
  dark: { id: "emboscada", title: "Emboscada", speed: 1.08, fury: 1.12 },
  steel: { id: "blindagem", title: "Blindagem", taken: 0.8, speed: 0.93 },
  fairy: { id: "graca", title: "Graça", mend: { amount: 7, seconds: 4 } },
};
export const passiveOf = (id: number): Passive => passives[familyOf(id)] || byType[species(id)?.types[0] || "normal"];

const typeName: Record<string, string> = { grass: "planta", water: "água", fire: "fogo", electric: "elétrico", poison: "veneno", psychic: "psíquico", ghost: "fantasma" };
const pct = (v: number) => Math.round(Math.abs(v - 1) * 100) + "%";
export function passiveText(p: Passive): string {
  return [
    p.speed && `Anda ${pct(p.speed)} mais ${p.speed > 1 ? "rápido" : "devagar"}`,
    p.reach && `técnicas de ${typeName[p.reach.type]} alcançam ${p.reach.meters} m a mais`,
    p.burn && `Queimaduras que causa duram ${p.burn} vezes mais`,
    p.recharge && `Técnicas de ${typeName[p.recharge.type]} recarregam ${pct(p.recharge.factor)} mais rápido`,
    p.taken && `Recebe ${pct(p.taken)} menos dano`,
    p.fury && `causa ${pct(p.fury)} mais dano com metade da vida ou menos`,
    p.mend && `Ao acertar a técnica, cura ${p.mend.amount} de vida do aliado mais ferido (a cada ${p.mend.seconds} s)`,
  ].filter(Boolean).join("; ").replace(/^./, (c) => c.toUpperCase()) + ".";
}
