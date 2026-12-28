import { evolutionsOf, names, restricted, species, speciesIds, starters } from "./index";
import { normalEncounters, restrictedSpecies } from "./encounters";
import { ventures } from "./ventures";

export type Availability = {
  id: number;
  name: string;
  status: "starter" | "wild" | "evolution" | "event" | "none";
  /** Habitats, espécie de origem ou evento. */
  from?: string;
  /** Por que não há caminho. */
  reason?: string;
};
const events = new Map(ventures.filter((v) => v.capture).map((v) => [v.stages.find((s) => s.boss)!.boss!.species, v.title]));
const wild = new Map(normalEncounters.map((e) => [e.species, e.biomes]));
/** Caminho de cada espécie, da origem à forma pedida. Restrita nunca entra por evolução. */
const paths = (() => {
  const out = new Map<number, number[]>([...starters, ...wild.keys(), ...events.keys()].map((id) => [id, [id]]));
  for (const id of out.keys()) for (const b of evolutionsOf(id)) if (!restricted(b.to) && !out.has(b.to)) out.set(b.to, [...out.get(id)!, b.to]);
  return out;
})();
export const routeOf = (id: number) => paths.get(id) || [];
const why = (id: number) => {
  const s = species(id)!;
  if (s.mythical) return "mítica: só por evento próprio, ainda não criado";
  if (s.legendary) return "lendária: só por evento próprio, ainda não criado";
  if (restricted(id)) return "ultracriatura ou paradoxo: só por evento próprio, ainda não criado";
  if (restrictedSpecies.has(id)) return "guardião ou chefe sem forma anterior no elenco";
  return "sem habitat compatível";
};
/** Situação de toda espécie do elenco, lida das mesmas regras que o jogo usa. */
export const availability = (): Availability[] =>
  speciesIds.map((id) => {
    const path = routeOf(id),
      base = { id, name: names[id] };
    if (starters.includes(id)) return { ...base, status: "starter" };
    if (events.has(id)) return { ...base, status: "event", from: events.get(id) };
    if (wild.has(id)) return { ...base, status: "wild", from: wild.get(id)!.join(", ") };
    if (path.length) return { ...base, status: "evolution", from: names[path[path.length - 2]] };
    return { ...base, status: "none", reason: why(id) };
  });
