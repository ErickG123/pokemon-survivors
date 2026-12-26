import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
const root = "EXPEDITIONS-PROMPTS-SDD";
const rows = JSON.parse(
  await readFile("docs/production/phase-data.json", "utf8"),
);
const index = await readFile(root + "/INDICE-FASES.md", "utf8");
const links = [...index.matchAll(/\| (P\d\d) \| \[([^\]]+)\]\(([^)]+)\)/g)];
if (links.length !== 47 || rows.length !== 47) throw Error("Índice incompleto");
let report =
  "# Estado das fases principais\n\nOs estados avaliam o gate completo. Dependências parciais continuam abertas. O trabalho está na árvore local e ainda não tem commit de implementação.\n\n| Fase | Estado | Evidência | Pendência |\n|---|---|---|---|\n";
for (const [, id, title, source] of links) {
  const [status, evidence, next] = rows[Number(id.slice(1))];
  const text = await readFile(path.join(root, source), "utf8");
  const objective =
    text.split("## Objetivo")[1]?.split("\n")[1]?.trim() || title;
  const tasks =
    text
      .split("## Implementação da fase")[1]
      ?.split("## Validação e conclusão")[0]
      ?.trim() || "Consultar o prompt de origem.";
  const validation =
    text
      .split("## Validação e conclusão")[1]
      ?.split("## Entrega e continuidade")[0]
      ?.trim() || "Consultar o prompt de origem.";
  const dir = "docs/specifications/" + id.toLowerCase();
  await mkdir(dir, { recursive: true });
  const spec =
    "# " +
    id +
    " — " +
    title +
    "\n\nFonte [prompt de fase](../../../" +
    root +
    "/" +
    source +
    ")\n\n## Objetivo\n\n" +
    objective +
    "\n\n## Resultado local\n\nEstado **" +
    status +
    "**. " +
    evidence +
    ".\n\n## Continuidade\n\n" +
    next +
    ".\n\n## Escopo solicitado\n\n" +
    tasks +
    "\n\n## Critérios originais\n\n" +
    validation +
    "\n";
  await writeFile(dir + "/README.md", spec);
  report +=
    "| [" +
    id +
    "](../specifications/" +
    id.toLowerCase() +
    "/README.md) · " +
    title +
    " | " +
    status +
    " | " +
    evidence +
    " | " +
    next +
    " |\n";
}
report +=
  "\nAs expansões E01–E05 são opcionais e permanecem fora do escopo executado.\n";
await writeFile("docs/production/phase-status.md", report);
console.log("47 especificações atualizadas.");
