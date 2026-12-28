// Importa do SpriteCollab todas as espécies com contribuição comunitária licenciada, em revisão fixa.
// Fica de fora o que é extraído de jogo comercial (crédito CHUNSOFT) ou não declara licença: não há permissão de uso.
// Só entra a forma base; quadro que não existe na fonte não é inventado.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { PNG } from "pngjs";

const REVISION = "7a29398ef80e2ad31dbba8c47f0c26f1af9fd60e";
const REPO = "https://github.com/PMDCollab/SpriteCollab";
const CACHE = ".cache/spritecollab";
const LICENSES = new Set(["CC_BY-NC_4", "PMDCollab_1", "PMDCollab_2"]);
const CLIPS = ["Idle", "Walk", "Attack"];
const git = (...a) => execFileSync("git", ["-C", CACHE, ...a], { stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 28 }).toString();

if (!existsSync(CACHE + "/.git")) {
  await mkdir(CACHE, { recursive: true });
  git("init", "-q");
  git("remote", "add", "origin", REPO);
}
git("fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", REVISION);
const files = new Set(git("ls-tree", "-r", "--name-only", REVISION).split("\n"));
const sparse = async (patterns) => {
  git("config", "core.sparseCheckout", "true");
  await writeFile(CACHE + "/.git/info/sparse-checkout", patterns.map((p) => "/" + p).join("\n") + "\n");
  git("checkout", "-q", "-f", REVISION);
  git("read-tree", "-mu", REVISION);
};
await sparse(["sprite/[0-9][0-9][0-9][0-9]/credits.txt", "portrait/[0-9][0-9][0-9][0-9]/credits.txt", "credit_names.txt", "license_history/*"]);

/** Última contribuição vigente de cada animação ou expressão. */
async function current(kind, dir) {
  const map = {};
  const path = `${CACHE}/${kind}/${dir}/credits.txt`;
  if (!existsSync(path)) return map;
  for (const line of (await readFile(path, "utf8")).split(/\r?\n/)) {
    const [, author, state, license, what] = line.split("\t");
    if (state === "CUR" && what) for (const w of what.split(",")) map[w] = { author, license };
  }
  return map;
}
const free = (c) => !!c && c.author !== "CHUNSOFT" && LICENSES.has(c.license);
const dirs = [...new Set([...files].map((f) => f.match(/^sprite\/(\d{4})\/credits\.txt$/)?.[1]).filter(Boolean))].filter((d) => d !== "0000").sort();
const wanted = [],
  excluded = { game: [], license: [], incomplete: [] };
for (const dir of dirs) {
  const credit = await current("sprite", dir),
    clips = CLIPS.filter((c) => files.has(`sprite/${dir}/${c}-Anim.png`) && files.has(`sprite/${dir}/${c}-Shadow.png`) && free(credit[c]));
  if (clips.includes("Idle") && clips.includes("Walk")) wanted.push({ dir, credit, clips, face: await current("portrait", dir) });
  else excluded[[credit.Idle, credit.Walk].some((c) => c?.author === "CHUNSOFT") ? "game" : credit.Idle && !free(credit.Idle) ? "license" : "incomplete"].push(Number(dir));
}
await sparse([
  ...wanted.flatMap((w) => [`sprite/${w.dir}/AnimData.xml`, ...w.clips.flatMap((c) => [`sprite/${w.dir}/${c}-Anim.png`, `sprite/${w.dir}/${c}-Shadow.png`])]),
  ...wanted.filter((w) => free(w.face.Normal)).map((w) => `portrait/${w.dir}/Normal.png`),
  "credit_names.txt", "license_history/*",
]);

const OUT = "apps/web/public/sprites",
  FACES = "apps/web/public/portraits";
await rm(OUT, { recursive: true, force: true });
await rm(FACES, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await mkdir(FACES, { recursive: true });
const sha = (b) => createHash("sha256").update(b).digest("hex");
const r1 = (n) => Math.round(n * 10) / 10;

async function clip(id, dir, name, xml, credit) {
  const block = [...xml.matchAll(/<Anim>([\s\S]*?)<\/Anim>/g)].map((m) => m[1]).find((b) => b.includes(`<Name>${name}</Name>`));
  const width = Number(block?.match(/<FrameWidth>(\d+)/)?.[1]),
    height = Number(block?.match(/<FrameHeight>(\d+)/)?.[1]),
    durations = [...(block || "").matchAll(/<Duration>(\d+)/g)].map((m) => Number(m[1]));
  if (!width || !height || !durations.length) throw new Error("metadados incompletos");
  const raw = await readFile(`${CACHE}/sprite/${dir}/${name}-Anim.png`),
    image = PNG.sync.read(raw),
    shadow = PNG.sync.read(await readFile(`${CACHE}/sprite/${dir}/${name}-Shadow.png`)),
    w = image.width,
    frames = w / width;
  if (!Number.isInteger(frames) || frames !== durations.length || image.height !== height * 8 || shadow.width !== w || shadow.height !== image.height) throw new Error("atlas fora do padrão de 8 direções");
  let top = height,
    bottom = 0;
  for (let y = 0; y < image.height; y++) for (let x = 0; x < w; x++) if (image.data[(y * w + x) * 4 + 3]) {
    top = Math.min(top, y % height);
    bottom = Math.max(bottom, (y % height) + 1);
  }
  const anchors = Array.from({ length: 8 }, (_, d) => {
    const row = Array.from({ length: frames }, (_, f) => {
      let x0 = width, y0 = height, x1 = -1, y1 = -1;
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (shadow.data[((d * height + y) * w + f * width + x) * 4 + 3]) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      return x1 < 0 ? null : [r1((x0 + x1 + 1) / 2), r1((y0 + y1 + 1) / 2), x1 - x0 + 1, y1 - y0 + 1];
    });
    // Quadro sem sombra (salto): vale o apoio do quadro válido mais próximo da mesma direção.
    return row.map((a, i) => a || row.slice(0, i).findLast(Boolean) || row.slice(i).find(Boolean));
  });
  if (anchors.some((row) => row.some((a) => !a))) throw new Error("direção sem apoio");
  const file = `${id}-${name}.png`;
  await writeFile(`${OUT}/${file}`, raw);
  return { file, width, height, frames, durations, visibleHeight: bottom - top, anchors, credit: credit.author, license: credit.license, sha256: sha(raw) };
}

const manifest = { schemaVersion: 2, source: REPO, revision: REVISION, licenses: [...LICENSES], usage: "Uso não comercial, com crédito aos autores. Direitos sobre as marcas e personagens não são concedidos.", species: {} },
  index = {},
  rejected = [];
for (const { dir, credit, clips, face } of wanted) {
  const id = Number(dir),
    xml = await readFile(`${CACHE}/sprite/${dir}/AnimData.xml`, "utf8"),
    animations = {};
  try {
    for (const name of clips) {
      try {
        animations[name] = await clip(id, dir, name, xml, credit[name]);
      } catch (e) {
        if (name !== "Attack") throw e;
        rejected.push(`${id} Attack: ${e.message}`);
      }
    }
  } catch (e) {
    rejected.push(`${id}: ${e.message}`);
    for (const a of Object.values(animations)) await rm(`${OUT}/${a.file}`);
    continue;
  }
  const s = (manifest.species[id] = { animations });
  const portrait = `${CACHE}/portrait/${dir}/Normal.png`;
  if (free(face.Normal) && existsSync(portrait)) {
    await copyFile(portrait, `${FACES}/${id}.png`);
    s.portrait = { credit: face.Normal.author, license: face.Normal.license, sha256: sha(await readFile(portrait)) };
  }
  const i = animations.Idle;
  index[id] = [i.width, i.height, i.frames, i.visibleHeight, s.portrait ? 1 : 0];
}
await writeFile("packages/game-content/data/sprites.json", JSON.stringify(manifest));
await writeFile("packages/game-content/data/sprite-index.json", JSON.stringify(index));

// Créditos legíveis: cada autor e as espécies em que trabalhou.
const names = Object.fromEntries((await readFile(CACHE + "/credit_names.txt", "utf8")).split(/\r?\n/).slice(1).map((l) => l.split("\t")).map(([n, id]) => [id, n]));
const authors = {};
for (const [id, s] of Object.entries(manifest.species))
  for (const c of [...Object.values(s.animations), s.portrait].filter(Boolean)) (authors[names[c.credit] || c.credit] ??= new Set()).add(Number(id));
await writeFile("packages/game-content/data/credits.json", JSON.stringify({ source: `${REPO}/tree/${REVISION}`, authors: Object.fromEntries(Object.entries(authors).sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).map(([n, v]) => [n, [...v]])) }));
await mkdir("docs/legal/spritecollab", { recursive: true });
await copyFile(CACHE + "/credit_names.txt", "docs/legal/sprite-credit-names.txt");
for (const f of await readdir(CACHE + "/license_history")) await copyFile(`${CACHE}/license_history/${f}`, "docs/legal/spritecollab/" + f);
await writeFile("packages/game-content/data/sprite-coverage.json", JSON.stringify({ revision: REVISION, imported: Object.keys(manifest.species).length, excluded: { extractedFromGame: excluded.game, withoutLicense: excluded.license, incomplete: excluded.incomplete }, rejected }, null, 1));
console.log(`SPRITES ${Object.keys(index).length} espécies · ${Object.values(manifest.species).filter((s) => s.portrait).length} retratos · fora: ${excluded.game.length} extraídas de jogo, ${excluded.license.length} sem licença, ${excluded.incomplete.length} incompletas · recusas técnicas: ${rejected.length}`);
