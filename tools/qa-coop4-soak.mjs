// Soak de cooperação: sessões seguidas de quatro clientes contra o mesmo processo da API, com memória, CPU e ritmo da simulação.
// Uso: SOAK_MINUTES=90 node tools/qa-coop4-soak.mjs            (clientes por protocolo, sem renderização)
//      SOAK_BROWSERS=1 SOAK_MINUTES=90 node tools/qa-coop4-soak.mjs   (quatro navegadores; exige GPU)
import { execFileSync, spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const minutes = Number(process.env.SOAK_MINUTES || 90),
  browsers = !!process.env.SOAK_BROWSERS,
  begin = Date.now(),
  dungeons = ["tide", "ember", "wind", "horizon", "veil", "echo"],
  rounds = [];
const sample = () => {
  if (process.platform !== "linux") return null;
  try {
    const pid = execFileSync("sh", ["-c", "pgrep -f 'src/server.ts' | while read p; do echo \"$(ps -o rss= -p $p) $p\"; done | sort -n | tail -1"]).toString().trim().split(/\s+/)[1];
    const [rss, cpu] = execFileSync("ps", ["-o", "rss=,cputimes=", "-p", pid]).toString().trim().split(/\s+/).map(Number);
    return { rssMb: Math.round(rss / 1024), cpuSeconds: cpu };
  } catch {
    return null;
  }
};
const once = () =>
  new Promise((done) => {
    // Cada rodada: Cap. 1 e 2, compras, Memorial, evento duas vezes com queda, equipamento disputado e uma incursão em rodízio.
    const child = browsers ? spawn("node", ["tools/qa-coop-playthrough.mjs", "4"]) : spawn("pnpm", ["-s", "qa:coop:protocol", "4"], { env: { ...process.env, QA_DUNGEON: dungeons[rounds.length % dungeons.length] }, shell: process.platform === "win32" });
    let tail = "";
    const keep = (d) => (tail = (tail + d).slice(-1500));
    child.stdout.on("data", keep);
    child.stderr.on("data", keep);
    child.on("close", (code) => done({ code, tail }));
  });
await mkdir("docs/qa/v8.1", { recursive: true });
const save = () => writeFile("docs/qa/v8.1/coop4-soak.json", JSON.stringify({ kind: browsers ? "4 navegadores" : "4 clientes por protocolo (sem renderização)", targetMinutes: minutes, elapsedMinutes: Math.round((Date.now() - begin) / 6000) / 10, rounds: rounds.length, failures: rounds.filter((r) => r.exitCode).length, samples: rounds }, null, 1));
while (Date.now() - begin < minutes * 60_000) {
  const t = Date.now(),
    { code, tail } = await once();
  const round = { at: Math.round((t - begin) / 1000), exitCode: code, ...sample() };
  if (!code && !browsers) {
    const r = JSON.parse(await readFile("docs/qa/coop-protocol-4.json", "utf8"));
    round.dungeon = r.dungeon.world;
    round.eventCaptors = r.event.captors;
    round.ticksPerSecond = [r.first, r.second].map((s) => Math.round((s.ticks / s.seconds) * 10) / 10);
  }
  if (code) round.error = tail.match(/Error: .*/)?.[0]?.slice(0, 300) || "sem mensagem";
  rounds.push(round);
  await save();
  // O cadastro aceita 8 contas por minuto; cada rodada cria cinco.
  await new Promise((r) => setTimeout(r, Math.max(0, 62_000 - (Date.now() - t))));
}
await save();
process.exit(rounds.some((r) => r.exitCode) ? 1 : 0);
