import reference from "../data/reference.json";
import types from "../data/types.json";
export { moves, technique } from "./moves";

type Raw = { name: string; types: string[]; stats: number[]; captureRate: number; growth: string | null; habitat: string | null; generation: number | null; legendary: boolean; mythical: boolean; abilities: string[]; encounterAreas: number | null };
const statKeys = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"] as const;
export type Stats = Record<(typeof statKeys)[number], number>;
export type Species = Omit<Raw, "stats"> & { id: number; stats: Stats; total: number };
const roster = new Map<number, Species>(
  Object.entries(reference.species as Record<string, Raw>).map(([id, s]) => [
    Number(id),
    { ...s, id: Number(id), stats: Object.fromEntries(statKeys.map((k, i) => [k, s.stats[i]])) as Stats, total: s.stats.reduce((a, b) => a + b, 0) },
  ]),
);
/** Toda espécie do elenco tem sprite licenciada; quem não tem, não existe no jogo. */
export const species = (id: number) => roster.get(id);
export const speciesIds = [...roster.keys()].sort((a, b) => a - b);
export const names: Record<number, string> = Object.fromEntries([...roster.values()].map((s) => [s.id, s.name]));
export const typeChart = types as Record<string, Record<string, string[]>>;
export const starters = [906, 909, 912];
export const elements: Record<string, string> = {
  grass: "#73d486", fire: "#ff8b55", water: "#61caff", electric: "#f8cf55", normal: "#c0b5a4", bug: "#a5d65b", poison: "#d082df", rock: "#c9b27c", ghost: "#9d8be8",
  dark: "#8a7d8f", psychic: "#ff8fbd", fairy: "#ffb3dc", ice: "#a4eaf2", dragon: "#8c9bff", steel: "#b4c6d4", ground: "#dba96a", fighting: "#e8785c", flying: "#a9c4ff",
};

type Branch = { from: number; to: number; any: Record<string, unknown>[] };
/** Ramos reais entre espécies presentes no elenco. As condições da fonte ficam só como referência. */
export const branches = (reference.evolutions as unknown as Branch[]).filter((b) => roster.has(b.from) && roster.has(b.to));
export const evolutionsOf = (id: number) => branches.filter((b) => b.from === id);
/** Próxima forma em campo. Com mais de um ramo vale o primeiro da fonte. */
export const evolution: Record<number, number> = {};
for (const b of branches) evolution[b.from] ??= b.to;

/** Ultracriaturas e paradoxos não têm marca de lendário na fonte, mas aqui também só existem por evento. */
const special = new Set([793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806, 984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995, 1005, 1006, 1007, 1008, 1009, 1010, 1020, 1021, 1022, 1023]);
/** Lendário, mítico, especial ou desconhecido: nunca em encontro comum. */
export const restricted = (id: number) => {
  const s = roster.get(id);
  return !s || s.legendary !== false || s.mythical !== false || special.has(id);
};
/** Pode compor equipe: tudo o que o jogador conseguiu registrar. */
export const playable = speciesIds;
