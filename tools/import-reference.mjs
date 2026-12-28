// Dados factuais de referência para itens e espécies em jogo. Fonte: espelho oficial da PokéAPI, em revisão fixa.
// Rodar de novo com o cache produz o mesmo arquivo. Nada disto é lido da rede durante a partida; imagens e textos longos não entram.
//   pnpm reference:import            usa o cache e baixa o que faltar
//   pnpm reference:import -- --refresh
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const REVISION = "b8b5ba7f990ced20bdffdb902685a9ea69df1931";
const ROOT = `https://raw.githubusercontent.com/PokeAPI/api-data/${REVISION}/data/api/v2/`;
const CACHE = `.cache/pokeapi-data/${REVISION}/`;
const refresh = process.argv.includes("--refresh");
/** Só o que o jogo usa. Raridade, preço e efeito no Field Atlas são decisões próprias. */
const BERRIES = ["oran", "sitrus", "pecha", "rawst", "lum"];
const SPECIES = JSON.parse(await readFile("packages/game-content/data/sprites.json", "utf8")).species;

const failures = [];
async function get(route) {
  const file = CACHE + route.replaceAll("/", "_") + ".json";
  if (!refresh) {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {
      /* ainda não está no cache */
    }
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(ROOT + route + "/index.json", { signal: AbortSignal.timeout(20000) });
      if (res.status === 404) {
        failures.push(route);
        return null;
      }
      if (!res.ok) throw new Error(`${route}: HTTP ${res.status}`);
      const data = await res.json();
      await mkdir(CACHE, { recursive: true });
      await writeFile(file, JSON.stringify(data));
      return data;
    } catch (e) {
      if (attempt >= 4) throw e;
      await new Promise((r) => setTimeout(r, 400 * 2 ** attempt));
    }
  }
}
const idOf = (ref) => (ref ? Number(ref.url.split("/").filter(Boolean).at(-1)) : null);
const nameOf = (ref) => ref?.name ?? null;

const index = await get("berry");
const items = {};
for (const name of BERRIES) {
  const entry = index.results.find((b) => b.name === name);
  if (!entry) {
    failures.push("berry/" + name);
    continue;
  }
  const berry = await get("berry/" + idOf(entry)),
    item = await get("item/" + idOf(berry.item));
  items[name] = { itemId: item.id, name: item.name, category: nameOf(item.category), berryId: berry.id, firmness: nameOf(berry.firmness), growthHours: berry.growth_time, maxHarvest: berry.max_harvest };
}

/** Cada ramo é uma alternativa (OU); dentro dele todas as condições valem juntas (E). Condição ausente fica ausente. */
const branches = (node, out = []) => {
  for (const next of node.evolves_to) {
    out.push({
      from: idOf(node.species),
      to: idOf(next.species),
      any: next.evolution_details.map((d) => Object.fromEntries(Object.entries(d).filter(([, v]) => v !== null && v !== "" && v !== false).map(([k, v]) => [k, typeof v === "object" ? v.name : v]))),
    });
    branches(next, out);
  }
  return out;
};
const species = {},
  evolutions = {},
  queue = Object.keys(SPECIES);
const english = (list) => list.find((n) => n.language.name === "en")?.name;
async function worker() {
  for (let id; (id = queue.shift()); ) {
    const s = await get("pokemon-species/" + id),
      p = await get("pokemon/" + id),
      seen = await get(`pokemon/${id}/encounters`),
      chain = await get("evolution-chain/" + idOf(s.evolution_chain));
    species[id] = {
      name: english(s.names) || s.name, types: p.types.map((t) => t.type.name),
      // vida, ataque, defesa, ataque especial, defesa especial, velocidade
      stats: ["hp", "attack", "defense", "special-attack", "special-defense", "speed"].map((k) => p.stats.find((v) => v.stat.name === k).base_stat),
      captureRate: s.capture_rate, growth: nameOf(s.growth_rate), habitat: nameOf(s.habitat), generation: idOf(s.generation),
      legendary: s.is_legendary, mythical: s.is_mythical, abilities: p.abilities.map((a) => a.ability.name),
      // Lista vazia é falta de dado na fonte, não prova de que a espécie não apareça em um bioma.
      encounterAreas: seen ? seen.length : null,
    };
    for (const e of branches(chain.chain)) evolutions[`${e.from}-${e.to}`] = e;
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
const data = { schemaVersion: 2, items, species: Object.fromEntries(Object.entries(species).sort((a, b) => a[0] - b[0])), evolutions: Object.values(evolutions).sort((a, b) => a.from - b.from || a.to - b.to) };
const raw = JSON.stringify(data);
await writeFile("packages/game-content/data/reference.json", raw);
await writeFile("packages/game-content/data/reference-manifest.json", JSON.stringify({
  source: "https://github.com/PokeAPI/api-data", revision: REVISION, schemaVersion: 2, sha256: createHash("sha256").update(raw).digest("hex"),
  resources: ["berry", "item", "pokemon-species", "pokemon", "pokemon/{id}/encounters", "evolution-chain"], missing: failures,
  usage: "Dados factuais de referência. Direitos de marca, arte, música e texto não são concedidos.",
}, null, 1));
console.log(`REFERENCE ${Object.keys(items).length} itens · ${Object.keys(species).length} espécies · ${data.evolutions.length} ramos · ausentes: ${failures.join(", ") || "nenhum"}`);
