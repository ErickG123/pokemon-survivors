import { evolutionsOf, restricted, species as speciesOf, speciesIds, starters } from "./index";

export type Habitat = "forest" | "coast" | "caldera" | "observatory" | "memorial";
export type EncounterMode = "expedition" | "training" | "survivors" | "endless" | "bossrush";
export type Rarity = "common" | "uncommon" | "rare" | "elite" | "exclusive";
export type Zone = "trail" | "grove" | "shore" | "grass" | "fishing";
export type EncounterContext = {
  biome: string;
  zone: Zone;
  weather: "clear" | "rain";
  time: "day" | "night";
  mode: EncounterMode;
  level: number;
  /** Risco da região: formas fortes só vivem em lugares perigosos. */
  risk?: number;
};
export type Classification = {
  speciesId: number; form: string; legendary: boolean; mythical: boolean;
};
export type EncounterEntry = {
  species: number; rarity: Rarity; biomes: Habitat[]; zones: Zone[];
  weather: EncounterContext["weather"][]; time: EncounterContext["time"][];
  modes: EncounterMode[]; minLevel: number; maxLevel: number; weight: number;
  limit: number; cooldown: number; capturable: boolean;
  minRisk?: number; maxRisk?: number;
};
const modes: EncounterMode[] = ["expedition", "survivors", "endless"];
const habitatOf: Record<string, Habitat[]> = {
  grass: ["forest"], bug: ["forest"], normal: ["forest"], poison: ["forest", "memorial"], fairy: ["forest", "observatory"], flying: ["forest", "coast", "observatory"],
  water: ["coast"], ice: ["coast", "observatory"], fire: ["caldera"], rock: ["caldera"], ground: ["caldera"], fighting: ["caldera"], dragon: ["caldera", "observatory"], steel: ["caldera", "observatory"],
  psychic: ["observatory"], electric: ["observatory"], ghost: ["memorial"], dark: ["memorial", "forest"],
};
/** Maior risco entre as regiões de cada habitat. */
const peak: Record<Habitat, number> = { forest: 2, coast: 3, caldera: 4, observatory: 5, memorial: 2 };
/** Guardiões de região e chefes de incursão: aparecem só na própria prova. */
export const guardians: Record<string, number> = { forest: 900, canopy: 709, autumn: 901, coast: 693, caldera: 776, observatory: 623};
const ventureBosses = [609, 526, 851, 823, 689, 681];
export const restrictedSpecies = new Set([...Object.values(guardians), ...ventureBosses]);
/** Uma regra por espécie, tirada de tipo e força. Raridade é decisão do jogo; o dado da fonte entra só como atributo. */
function entryOf(id: number): EncounterEntry | undefined {
  if (restricted(id) || restrictedSpecies.has(id)) return;
  const s = speciesOf(id)!,
    biomes = [...new Set(s.types.flatMap((t) => habitatOf[t] || []))],
    water = s.types.includes("water"),
    nocturnal = s.types.includes("ghost") || s.types.includes("dark");
  const rarity: Rarity = starters.includes(id) ? "rare" : s.total <= 330 ? "common" : s.total <= 430 ? "uncommon" : "rare";
  return {
    species: id, rarity, biomes,
    zones: [...(water ? (["shore", "fishing"] as const) : []), ...(s.types.length === 1 && water ? [] : (["trail"] as const)), "grove", "grass"],
    weather: s.types[0] === "fire" ? ["clear"] : ["clear", "rain"],
    // No Memorial a luz é sempre baixa: o horário só restringe a noite das matas.
    time: nocturnal && !biomes.includes("memorial") ? ["night"] : ["day", "night"],
    modes, minLevel: rarity === "rare" && !starters.includes(id) ? 2 : 1, maxLevel: 99,
    weight: rarity === "common" ? 6 : rarity === "uncommon" ? 3 : s.total > 520 ? 0.5 : 1,
    limit: rarity === "common" ? 4 : 2, cooldown: rarity === "common" ? 2 : rarity === "uncommon" ? 5 : 12, capturable: true,
    // Nunca acima do lugar mais perigoso do próprio habitat: toda espécie comum pode ser encontrada.
    minRisk: Math.min(s.total > 520 ? 4 : s.total > 470 ? 3 : s.total > 430 ? 2 : 1, Math.max(...biomes.map((b) => peak[b]))), maxRisk: s.total <= 300 && !starters.includes(id) ? Math.max(4, Math.min(...biomes.map((b) => peak[b]))) : 5,
  };
}
export const normalEncounters: EncounterEntry[] = speciesIds.flatMap((id) => entryOf(id) || []);
/** Registráveis sem evento: encontráveis em campo, mais tudo o que evolui delas. É o total mostrado na Pokédex. */
export const obtainable: Set<number> = (() => {
  const out = new Set([...starters, ...normalEncounters.map((e) => e.species)]);
  for (const id of out) for (const b of evolutionsOf(id)) if (!restricted(b.to)) out.add(b.to);
  return out;
})();
/** Marca de lendário e mítico de toda espécie do elenco, como a fonte informa. */
export const classifications: Record<number, Classification> = Object.fromEntries(
  speciesIds.map((id) => { const s = speciesOf(id)!; return [id, { speciesId: id, form: s.name, legendary: s.legendary, mythical: s.mythical }]; }),
);
export function normalRejection(entry: EncounterEntry, flags: Record<number, Classification> = classifications): string | undefined {
  const c = flags[entry.species];
  if (!c || typeof c.legendary !== "boolean" || typeof c.mythical !== "boolean") return "classificação desconhecida";
  if (c.legendary || c.mythical) return "espécie canônica restrita";
  if (flags === classifications && restricted(entry.species)) return "espécie especial";
  if (restrictedSpecies.has(entry.species)) return "espécie especial";
  if (entry.rarity === "elite" || entry.rarity === "exclusive") return "raridade restrita";
  if (!Number.isFinite(entry.weight) || entry.weight <= 0 || entry.limit < 1 || entry.cooldown < 0 ||
      entry.minLevel > entry.maxLevel || !entry.biomes.length || !entry.zones.length ||
      !entry.modes.length || !entry.weather.length || !entry.time.length) return "política inválida";
}
export function validateEncounters(entries: EncounterEntry[], flags = classifications) {
  return entries.flatMap((entry, index) => {
    const reason = normalRejection(entry, flags);
    return reason ? [index + ": " + reason + " (" + entry.species + ")"] : [];
  });
}
export function normalPool(context: EncounterContext, entries = normalEncounters) {
  return entries.filter(e => !normalRejection(e) && e.biomes.some(b=>b===context.biome) &&
    e.zones.includes(context.zone) && e.weather.includes(context.weather) && e.time.includes(context.time) &&
    e.modes.includes(context.mode) && context.level >= e.minLevel && context.level <= e.maxLevel &&
    (context.risk === undefined || (context.risk >= (e.minRisk || 1) && context.risk <= (e.maxRisk || 5))));
}
export function selectNormal(context: EncounterContext, roll: number, entries = normalEncounters) {
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) return undefined;
  const pool = normalPool(context, entries);
  let value = roll * pool.reduce((sum,e)=>sum+e.weight,0);
  return pool.find(e => (value -= e.weight) < 0);
}
/** Elenco de uma saída: poucas espécies por vez, sorteadas do habitat. Cada expedição encontra uma fauna diferente. */
export function castFor(biome: string, risk: number, roll: () => number): number[] {
  const pool = normalEncounters.filter((e) => e.biomes.some((b) => b === biome) && risk >= (e.minRisk || 1) && risk <= (e.maxRisk || 5));
  const draw = (rarity: Rarity, n: number, day = false) => {
    const from = pool.filter((e) => e.rarity === rarity && (!day || e.time.includes("day")) && e.minLevel <= 2),
      out: number[] = [];
    while (out.length < n && from.length) out.push(from.splice(Math.floor(roll() * from.length), 1)[0].species);
    return out;
  };
  // Dois comuns ativos de dia garantem que a mata nunca fique vazia.
  return [...new Set([...draw("common", 2, true), ...draw("common", 3), ...draw("uncommon", 3), ...draw("rare", 3)])];
}
/** Restringe os encontros ao elenco da saída. */
export const entriesOf = (cast?: number[]) => (cast ? normalEncounters.filter((e) => cast.includes(e.species)) : normalEncounters);

type Exclusive = { id: string; modes: EncounterMode[]; gate: string; location: string; limit: number; cooldown: number; capturable: boolean };
export const exclusiveEncounters: Exclusive[] = [
  { id: "ruin-guardian", modes: ["expedition"], gate: "objective", location: "objective", limit: 1, cooldown: 0, capturable: false },
  { id: "guardian-trial", modes: ["bossrush"], gate: "wave", location: "arena", limit: 3, cooldown: 0, capturable: false },
  { id: "training-target", modes: ["training"], gate: "practice", location: "training", limit: 1000000, cooldown: 0, capturable: false },
  /** Chefe de incursão ou de evento: a espécie vem da própria incursão. */
  { id: "venture-boss", modes: ["expedition"], gate: "stage", location: "anchor", limit: 1, cooldown: 0, capturable: false },
];
/** Espécie de cada encontro exclusivo. Mundo sem guardião não tem um. */
export const exclusiveSpecies = (id: string, layout?: string, boss?: number): number | undefined =>
  id === "training-target" ? 930 : id === "venture-boss" ? boss : guardians[layout || ""];
export function authorizeExclusive(input: {
  id: string; species: number; layout?: string; boss?: number; mode: EncounterMode; location: string;
  gate: string; gateSatisfied: boolean; appearances: number; elapsed: number;
}) {
  const e = exclusiveEncounters.find(e=>e.id===input.id);
  if (!e || exclusiveSpecies(input.id, input.layout, input.boss) !== input.species || !classifications[input.species] ||
      !e.modes.includes(input.mode) || e.location!==input.location || e.gate!==input.gate || !input.gateSatisfied ||
      !Number.isSafeInteger(input.appearances) || input.appearances<0 || input.appearances>=e.limit ||
      !Number.isFinite(input.elapsed) || input.elapsed<e.cooldown) return undefined;
  return e;
}

export function inspectEncounters(
  context: EncounterContext,
  rolls: number[],
  entries = normalEncounters,
  flags = classifications,
) {
  const allowed = normalPool(context, entries);
  const rejected = entries
    .map((entry) => {
      const policyReason = normalRejection(entry, flags);
      if (policyReason) return { species: entry.species, rarity: entry.rarity, reason: policyReason };
      if (!entry.biomes.some((b) => b === context.biome))
        return { species: entry.species, rarity: entry.rarity, reason: "bioma incompatível" };
      if (!entry.zones.includes(context.zone))
        return { species: entry.species, rarity: entry.rarity, reason: "zona incompatível" };
      if (!entry.weather.includes(context.weather))
        return { species: entry.species, rarity: entry.rarity, reason: "clima incompatível" };
      if (!entry.time.includes(context.time))
        return { species: entry.species, rarity: entry.rarity, reason: "horário incompatível" };
      if (!entry.modes.includes(context.mode))
        return { species: entry.species, rarity: entry.rarity, reason: "modo incompatível" };
      if (context.level < entry.minLevel || context.level > entry.maxLevel)
        return { species: entry.species, rarity: entry.rarity, reason: "nível fora da faixa" };
      return null;
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
  const histogram: Record<number, number> = {};
  for (const r of rolls) {
    const picked = selectNormal(context, r, entries);
    if (picked) histogram[picked.species] = (histogram[picked.species] || 0) + 1;
  }
  return { allowed, rejected, histogram };
}
