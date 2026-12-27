import catalog from "../data/catalog.json";
export { catalog };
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
};
export const evolution: Record<number, number> = {
  906: 907,
  907: 908,
  909: 910,
  910: 911,
  912: 913,
  913: 914,
};
export const techniques: Record<
  number,
  { name: string; type: string; power: number; range: number; cooldown: number }
> = {
  906: { name: "Folhagem", type: "grass", power: 22, range: 7, cooldown: 1.4 },
  909: { name: "Brasa", type: "fire", power: 24, range: 9, cooldown: 1.7 },
  912: {
    name: "Jato d’água",
    type: "water",
    power: 20,
    range: 8,
    cooldown: 1.1,
  },
};
export function technique(id: number) {
  return (
    techniques[id] ||
    techniques[
      (
        {
          907: 906,
          908: 906,
          910: 909,
          911: 909,
          913: 912,
          914: 912,
        } as Record<number, number>
      )[id]
    ] || {
      name: "Investida",
      type: "normal",
      power: 18,
      range: 6,
      cooldown: 1.5,
    }
  );
}
export function species(id: number) {
  return catalog.species.find((s) => s.id === id);
}

export const playable = [...starters, 900, 902, 930];
