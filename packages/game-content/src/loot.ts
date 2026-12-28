import { items, tierOrder, type Tier } from "./items";

/** De onde vem a recompensa. O núcleo escolhe pela fonte real; o cliente nunca informa a tabela. */
export type LootSource = "cache" | "vault" | "mob" | "elite" | "berry" | "herb" | "ore" | "fishing";
type Entry = { item: string; weight: number; min?: number; max?: number; biomes?: string[] };
export type LootTable = {
  revision: number;
  label: string;
  /** Sorteios independentes por fonte. */
  rolls: number;
  /** Chance de cada sorteio render algo, em pontos-base (10 000 = sempre). */
  drop: number;
  /** Divisão entre raridades, em pontos-base; soma 10 000. */
  tiers: Partial<Record<Tier, number>>;
  entries: Entry[];
};
const e = (item: string, weight: number, max = 1, biomes?: string[]): Entry => ({ item, weight, ...(max > 1 ? { max } : {}), ...(biomes ? { biomes } : {}) });
const general = [
  e("oran_berry", 5, 2), e("pecha_berry", 2), e("rawst_berry", 2), e("field_quartz", 3, 2),
  e("capture_orb_plus", 5), e("field_kit", 3), e("swift_tonic", 2), e("moss_infusion", 2), e("shell_tonic", 2), e("sitrus_berry", 2), e("pearl_shell", 3, 1, ["coast", "tide"]),
  e("research_tonic", 2), e("focus_tonic", 2), e("lum_berry", 2), e("raw_amber", 2), e("veil_essence", 4, 1, ["memorial", "veil"]),
  e("star_shard", 3), e("lineage_crystal", 1), e("old_seal", 1),
];
/** Equipamentos só saem de baús e guardiões. */
const geared = [...general, e("trail_band", 1), e("stone_charm", 1), e("moss_knot", 1), e("sight_lens", 1), e("veil_thread", 1, 1, ["memorial", "veil", "horizon"]), e("basalt_hide", 1, 1, ["caldera", "ember"]), e("tide_bell", 1, 1, ["coast", "tide"]), e("horizon_sigil", 1, 1, ["observatory", "horizon"])];
export const lootTables: Record<LootSource, LootTable> = {
  cache: { revision: 2, label: "Baú de campo", rolls: 2, drop: 10000, tiers: { common: 4500, uncommon: 4200, rare: 1100, epic: 180, legendary: 20 }, entries: geared },
  vault: { revision: 2, label: "Baú de incursão", rolls: 3, drop: 10000, tiers: { common: 2000, uncommon: 4200, rare: 3000, epic: 730, legendary: 70 }, entries: geared },
  mob: { revision: 1, label: "Selvagem", rolls: 1, drop: 2600, tiers: { common: 7600, uncommon: 2100, rare: 280, epic: 20 }, entries: general.filter((x) => items[x.item].tier !== "legendary") },
  elite: { revision: 2, label: "Guardião", rolls: 2, drop: 10000, tiers: { common: 2000, uncommon: 4400, rare: 3000, epic: 560, legendary: 40 }, entries: geared },
  berry: { revision: 1, label: "Fruteira", rolls: 1, drop: 10000, tiers: { common: 8200, uncommon: 1600, rare: 200 }, entries: [e("oran_berry", 5, 3), e("pecha_berry", 3, 2), e("rawst_berry", 3, 2), e("sitrus_berry", 1), e("lum_berry", 1)] },
  herb: { revision: 1, label: "Ervas", rolls: 1, drop: 10000, tiers: { common: 5000, uncommon: 4500, rare: 500 }, entries: [e("pecha_berry", 1), e("rawst_berry", 1), e("moss_infusion", 3), e("swift_tonic", 2), e("shell_tonic", 1), e("focus_tonic", 1)] },
  ore: { revision: 1, label: "Veio mineral", rolls: 1, drop: 10000, tiers: { common: 6800, uncommon: 0, rare: 2700, epic: 480, legendary: 20 }, entries: [e("field_quartz", 1, 3), e("raw_amber", 1), e("veil_essence", 1, 1, ["memorial", "veil", "echo", "horizon"]), e("star_shard", 1), e("old_seal", 1)] },
  fishing: { revision: 1, label: "Pesca", rolls: 1, drop: 10000, tiers: { common: 5200, uncommon: 4000, rare: 740, epic: 60 }, entries: [e("field_quartz", 2, 2), e("oran_berry", 1), e("pearl_shell", 3), e("capture_orb_plus", 1), e("raw_amber", 1), e("star_shard", 1)] },
};

const eligible = (t: LootTable, tier: Tier, biome: string) => t.entries.filter((x) => items[x.item]?.tier === tier && (!x.biomes || x.biomes.includes(biome)));
/** Chances reais no bioma. Raridade sem item elegível cede seu peso às demais, na mesma proporção. */
export function oddsOf(source: LootSource, biome: string, tables = lootTables) {
  const t = tables[source],
    open = tierOrder.filter((k) => (t.tiers[k] || 0) > 0 && eligible(t, k, biome).length),
    sum = open.reduce((s, k) => s + t.tiers[k]!, 0);
  return open.flatMap((tier) => {
    const pool = eligible(t, tier, biome),
      weight = pool.reduce((s, x) => s + x.weight, 0),
      share = t.tiers[tier]! / sum;
    return pool.map((x) => ({ item: x.item, tier, min: x.min || 1, max: x.max || x.min || 1, share, within: x.weight / weight, /** Chance absoluta por sorteio. */ chance: (t.drop / 10000) * share * (x.weight / weight) }));
  });
}
export type Drop = { item: string; quantity: number };
/** Único sorteio de recompensa do jogo. `roll` devolve [0, 1). */
export function rollLoot(source: LootSource, biome: string, roll: () => number, tables = lootTables): Drop[] {
  const t = tables[source],
    odds = oddsOf(source, biome, tables),
    out: Drop[] = [];
  for (let i = 0; i < t.rolls; i++) {
    // Sempre os mesmos quatro números por sorteio, para um resultado não deslocar o seguinte.
    const [drop, tier, entry, amount] = [roll(), roll(), roll(), roll()];
    if (drop * 10000 >= t.drop || !odds.length) continue;
    const shares = tierOrder.map((k) => ({ k, share: odds.find((o) => o.tier === k)?.share || 0 })).filter((v) => v.share > 0);
    let left = tier;
    const chosen = shares.find((v) => (left -= v.share) < 0) || shares[shares.length - 1];
    let within = entry;
    const pool = odds.filter((o) => o.tier === chosen.k),
      hit = pool.find((o) => (within -= o.within) < 0) || pool[pool.length - 1],
      quantity = hit.min + Math.floor(amount * (hit.max - hit.min + 1)),
      same = out.find((d) => d.item === hit.item);
    if (same) same.quantity += quantity;
    else out.push({ item: hit.item, quantity });
  }
  return out;
}
export function validateLoot(tables: Record<string, LootTable> = lootTables): string[] {
  return Object.entries(tables).flatMap(([id, t]) => {
    const errors: string[] = [],
      sum = Object.values(t.tiers).reduce((s, n) => s + n, 0);
    if (sum !== 10000) errors.push(`${id}: raridades somam ${sum}`);
    if (!Number.isInteger(t.drop) || t.drop < 0 || t.drop > 10000 || !Number.isInteger(t.rolls) || t.rolls < 1) errors.push(`${id}: chance ou sorteios inválidos`);
    if (Object.values(t.tiers).some((n) => !Number.isInteger(n) || n < 0)) errors.push(`${id}: peso de raridade inválido`);
    for (const x of t.entries) {
      if (!items[x.item] || items[x.item].service) errors.push(`${id}: item inválido ${x.item}`);
      else if (!t.tiers[items[x.item].tier]) errors.push(`${id}: ${x.item} nunca sai`);
      if (!(x.weight > 0) || !Number.isFinite(x.weight) || (x.max ?? 1) < (x.min ?? 1) || (x.min ?? 1) < 1) errors.push(`${id}: entrada inválida ${x.item}`);
    }
    return errors;
  });
}
