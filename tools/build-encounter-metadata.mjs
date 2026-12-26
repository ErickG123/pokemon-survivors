import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const catalog = JSON.parse(await readFile("packages/game-content/data/catalog.json", "utf8"));
const entries = {};
for (const species of catalog.species) {
  const url = "https://pokeapi.co/api/v2/pokemon-species/" + species.speciesId + "/";
  let raw;
  try {
    raw = await readFile(".cache/pokeapi/pokemon-species_" + species.form + ".json", "utf8");
  } catch {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error("Falha ao consultar " + url);
    raw = await response.text();
  }
  const data = JSON.parse(raw);
  if (data.id !== species.speciesId || typeof data.is_legendary !== "boolean" ||
      typeof data.is_mythical !== "boolean") throw Error("Classificação inválida " + species.form);
  entries[species.id] = {
    speciesId: data.id, form: species.form,
    legendary: data.is_legendary, mythical: data.is_mythical,
    source: url, snapshotSha256: createHash("sha256").update(raw).digest("hex"),
  };
}
await writeFile("packages/game-content/data/encounter-canonical.json",
  JSON.stringify({ schemaVersion: 1, entries }, null, 2) + "\n");
console.log(Object.keys(entries).length + " classificações canônicas verificadas");
