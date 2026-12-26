import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const refresh = process.argv.includes("--refresh");
const cache = ".cache/pokeapi";
await mkdir(cache, { recursive: true });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(route) {
  const file = cache + "/" + route.replaceAll("/", "_") + ".json";
  if (!refresh) {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {}
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch("https://pokeapi.co/api/v2/" + route + "/", {
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      await writeFile(file, JSON.stringify(data));
      await pause(120);
      return data;
    } catch (e) {
      if (attempt === 3) throw e;
      await pause(500 * 2 ** attempt);
    }
  }
}
const ids = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 16, 19, 25, 900, 902, 906, 907, 908, 909,
  910, 911, 912, 913, 914, 930,
];
const species = [];
const chains = {};
for (const id of ids) {
  const p = await get("pokemon/" + id);
  const s = await get("pokemon-species/" + p.species.name);
  const chainId = s.evolution_chain.url.split("/").filter(Boolean).at(-1);
  if (!chains[chainId]) {
    const c = await get("evolution-chain/" + chainId);
    chains[chainId] = c.chain;
  }
  species.push({
    id: p.id,
    speciesId: s.id,
    form: p.name,
    names: s.names.map((n) => ({ language: n.language.name, name: n.name })),
    types: p.types.map((t) => t.type.name),
    stats: Object.fromEntries(p.stats.map((s) => [s.stat.name, s.base_stat])),
    height: p.height,
    weight: p.weight,
    abilities: p.abilities.map((a) => a.ability.name),
    chainId: Number(chainId),
    moves: p.moves.map((m) => m.move.name),
  });
}
const types = {};
for (const name of [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
]) {
  const t = await get("type/" + name);
  types[name] = Object.fromEntries(
    Object.entries(t.damage_relations).map(([k, v]) => [
      k,
      v.map((x) => x.name),
    ]),
  );
}
const moves = {};
for (const name of [
  "vine-whip",
  "ember",
  "water-gun",
  "tackle",
  "thunder-shock",
]) {
  const m = await get("move/" + name);
  moves[name] = {
    id: m.id,
    type: m.type.name,
    power: m.power,
    accuracy: m.accuracy,
    pp: m.pp,
    category: m.damage_class.name,
  };
}
const data = {
  schemaVersion: 1,
  source: "https://pokeapi.co/api/v2/",
  species,
  chains,
  types,
  moves,
};
const raw = JSON.stringify(data, null, 2);
await mkdir("packages/game-content/data", { recursive: true });
await writeFile("packages/game-content/data/catalog.json", raw);
await writeFile(
  "packages/game-content/data/manifest.json",
  JSON.stringify(
    {
      source: data.source,
      schemaVersion: 1,
      sha256: createHash("sha256").update(raw).digest("hex"),
      usage:
        "Referência de dados; direitos de marcas e recursos subjacentes não concedidos",
    },
    null,
    2,
  ),
);
console.log(
  "Catálogo",
  species.length,
  "formas,",
  Object.keys(types).length,
  "tipos",
);
