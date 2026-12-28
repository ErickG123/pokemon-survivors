import canonical from "../data/encounter-canonical.json";

export type Habitat = "forest" | "coast" | "caldera" | "observatory";
export type EncounterMode = "expedition" | "training" | "survivors" | "endless" | "bossrush";
export type Rarity = "common" | "uncommon" | "rare" | "elite" | "exclusive";
export type EncounterContext = {
  biome: string;
  zone: "trail" | "grove" | "shore";
  weather: "clear" | "rain";
  time: "day" | "night";
  mode: EncounterMode;
  level: number;
};
export type Classification = {
  speciesId: number; form: string; legendary: boolean; mythical: boolean;
};
export type EncounterEntry = {
  species: number; rarity: Rarity; biomes: Habitat[]; zones: EncounterContext["zone"][];
  weather: EncounterContext["weather"][]; time: EncounterContext["time"][];
  modes: EncounterMode[]; minLevel: number; maxLevel: number; weight: number;
  limit: number; cooldown: number; capturable: boolean;
};
// Design classifications are independent of canonical legendary/mythical flags.
// Kleavor is an elite guardian; Basculegion requires a water locomotion profile.
const modes: EncounterMode[] = ["expedition", "survivors", "endless"];
const weather: EncounterContext["weather"][] = ["clear", "rain"];
const time: EncounterContext["time"][] = ["day", "night"];
export const normalEncounters: EncounterEntry[] = [
  {species:930, rarity:"common", biomes:["forest"], zones:["trail","grove"], weather, time, modes, minLevel:1,maxLevel:99,weight:6,limit:7,cooldown:2,capturable:true},
  {species:906, rarity:"uncommon", biomes:["forest"], zones:["grove","trail"], weather, time:["day"], modes, minLevel:1,maxLevel:99,weight:3,limit:4,cooldown:5,capturable:true},
  {species:909, rarity:"rare", biomes:["forest"], zones:["grove"], weather:["clear"], time:["day"], modes, minLevel:2,maxLevel:99,weight:1,limit:2,cooldown:12,capturable:true},
  {species:912, rarity:"common", biomes:["coast"], zones:["shore","trail"], weather, time, modes, minLevel:1,maxLevel:99,weight:6,limit:6,cooldown:3,capturable:true},
  {species:930, rarity:"uncommon", biomes:["coast"], zones:["trail"], weather, time, modes, minLevel:1,maxLevel:99,weight:3,limit:4,cooldown:5,capturable:true},
  {species:906, rarity:"rare", biomes:["coast"], zones:["trail"], weather:["clear"], time:["day"], modes, minLevel:2,maxLevel:99,weight:1,limit:2,cooldown:12,capturable:true},
  {species:909, rarity:"common", biomes:["caldera"], zones:["trail","grove"], weather, time, modes, minLevel:1,maxLevel:99,weight:6,limit:6,cooldown:2,capturable:true},
  {species:930, rarity:"uncommon", biomes:["caldera"], zones:["trail"], weather, time, modes, minLevel:1,maxLevel:99,weight:3,limit:4,cooldown:5,capturable:true},
  {species:930, rarity:"common", biomes:["observatory"], zones:["trail","grove"], weather, time, modes, minLevel:1,maxLevel:99,weight:5,limit:6,cooldown:3,capturable:true},
  {species:909, rarity:"uncommon", biomes:["observatory"], zones:["grove","trail"], weather, time, modes, minLevel:2,maxLevel:99,weight:3,limit:4,cooldown:5,capturable:true},
  {species:912, rarity:"rare", biomes:["observatory"], zones:["grove"], weather, time, modes, minLevel:2,maxLevel:99,weight:2,limit:3,cooldown:8,capturable:true},
];
export const restrictedSpecies = new Set([900, 902]);
export const classifications: Record<number, Classification> = canonical.entries;
export function normalRejection(entry: EncounterEntry, flags: Record<number, Classification> = classifications): string | undefined {
  const c = flags[entry.species];
  if (!c || typeof c.legendary !== "boolean" || typeof c.mythical !== "boolean") return "classificação desconhecida";
  if (c.legendary || c.mythical) return "espécie canônica restrita";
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
    e.modes.includes(context.mode) && context.level >= e.minLevel && context.level <= e.maxLevel);
}
export function selectNormal(context: EncounterContext, roll: number, entries = normalEncounters) {
  if (!Number.isFinite(roll) || roll < 0 || roll >= 1) return undefined;
  const pool = normalPool(context, entries);
  let value = roll * pool.reduce((sum,e)=>sum+e.weight,0);
  return pool.find(e => (value -= e.weight) < 0);
}
export const exclusiveEncounters = [
  {id:"ruin-guardian", species:900, biomes:["forest","coast","caldera","observatory"], modes:["expedition"],
   gate:"objective", location:"objective", limit:1, cooldown:0, capturable:false},
  {id:"guardian-trial", species:900, biomes:["forest","coast","caldera","observatory"], modes:["bossrush"],
   gate:"wave", location:"arena", limit:3, cooldown:0, capturable:false},
  {id:"training-target", species:930, biomes:["forest","coast","caldera","observatory","base"], modes:["training"],
   gate:"practice", location:"training", limit:1000000, cooldown:0, capturable:false},
] as const;
export function authorizeExclusive(input: {
  id: string; species: number; biome: string; mode: EncounterMode; location: string;
  gate: string; gateSatisfied: boolean; appearances: number; elapsed: number;
}) {
  const e = exclusiveEncounters.find(e=>e.id===input.id && e.species===input.species);
  const c = classifications[input.species];
  if (!e || !c || !e.biomes.some(b=>b===input.biome) || !e.modes.some(m=>m===input.mode) ||
      e.location!==input.location || e.gate!==input.gate || !input.gateSatisfied ||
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
