// Situação de cada espécie, por conjunto e reproduzível. Uso: pnpm qa:catalog → docs/qa/v8.1/catalog.{json,md}
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { availability } from "../packages/game-content/src/availability";
import { species } from "../packages/game-content/src/index";
const root = new URL("..", import.meta.url),
  read = (p: string) => JSON.parse(readFileSync(new URL(p, root), "utf8"));
const index = read("packages/game-content/data/sprite-index.json"),
  coverage = read("packages/game-content/data/sprite-coverage.json"),
  credits = read("packages/game-content/data/credits.json"),
  credited = new Set((Object.values(credits.authors) as number[][]).flat()),
  list = availability();
const rows = list.map((x) => ({ ...x, generation: species(x.id)!.generation, sprite: !!(index[x.id] || index.sprites?.[x.id]), portrait: existsSync(new URL(`apps/web/public/portraits/${x.id}.png`, root)), credited: credited.has(x.id) }));
const by = (s: string) => rows.filter((r) => r.status === s).length,
  none = rows.filter((r) => r.status === "none"),
  reasons = Object.entries(none.reduce<Record<string, number>>((o, r) => ({ ...o, [r.reason!]: (o[r.reason!] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
const totals = { roster: rows.length, starter: by("starter"), wild: by("wild"), evolution: by("evolution"), event: by("event"), obtainable: rows.length - none.length, unavailable: none.length };
writeFileSync(new URL("docs/qa/v8.1/catalog.json", root), JSON.stringify({ totals, reasons: Object.fromEntries(reasons), species: rows }, null, 0).replaceAll('},{"id"', '},\n{"id"') + "\n");
const line = (r: (typeof rows)[0]) => `${r.name} (${r.id})`;
writeFileSync(
  new URL("docs/qa/v8.1/catalog.md", root),
  `# V8.1 — Catálogo e caminho de cada espécie

Gerado por \`pnpm qa:catalog\` a partir das regras do jogo. Lista completa em [catalog.json](catalog.json). A unidade é sempre a espécie; o elenco usa só a forma padrão de cada uma.

| Conjunto | Espécies |
|---|---|
| Elenco com sprite licenciada e dados | ${totals.roster} |
| Inicial | ${totals.starter} |
| Encontrada em campo | ${totals.wild} |
| Só por evolução | ${totals.evolution} |
| Só por evento | ${totals.event} |
| **Obtíveis (soma das quatro acima)** | **${totals.obtainable}** |
| No catálogo, sem caminho | ${totals.unavailable} |

Os conjuntos não se sobrepõem: quem aparece em campo e também evolui conta como "em campo". As espécies que o SpriteCollab tem apenas com sprite extraída de jogo comercial nunca entraram no elenco e estão em [import.md](../v8/import.md); não fazem parte desta soma.

## Sem caminho, e por quê

| Motivo | Espécies |
|---|---|
${reasons.map(([k, n]) => `| ${k} | ${n} |`).join("\n")}

${reasons.map(([k]) => `**${k[0].toUpperCase() + k.slice(1)}:** ${none.filter((r) => r.reason === k).map(line).join(", ")}.`).join("\n\n")}

## Só por evento

${rows.filter((r) => r.status === "event").map((r) => `- ${line(r)}: ${r.from}`).join("\n")}
`,
);
console.log(JSON.stringify({ totals, reasons, missing: { sprite: rows.filter((r) => !r.sprite).length, portrait: rows.filter((r) => !r.portrait).length, credit: rows.filter((r) => !r.credited).length } }), Object.keys(coverage).slice(0, 5));
