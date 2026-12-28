import catalog from "../data/catalog.json";
export { catalog };
export { moves, technique } from "./moves";
export type Species = (typeof catalog.species)[number];
export const starters = [906, 909, 912];
export const names: Record<number, string> = Object.fromEntries(
  catalog.species.map((s) => [
    s.id,
    // "basculegion-male" é identificador da fonte, não nome de tela.
    s.form.charAt(0).toUpperCase() + s.form.slice(1).replace(/-(male|female)$/, ""),
  ]),
);
export const elements: Record<string, string> = {
  grass: "#73d486",
  fire: "#ff8b55",
  water: "#61caff",
  electric: "#f8cf55",
  normal: "#c0b5a4",
  bug: "#a5d65b",
  poison: "#d082df",
  rock: "#c9b27c",
};
export const evolution: Record<number, number> = {
  906: 907,
  907: 908,
  909: 910,
  910: 911,
  912: 913,
  913: 914,
};
export function species(id: number) {
  return catalog.species.find((s) => s.id === id);
}

export const playable = [...starters, 900, 902, 930];
