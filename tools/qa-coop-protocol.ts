// Coop autoritativo por protocolo real (HTTP + WebSocket + PostgreSQL), sem renderização: não depende de FPS.
// Uso: pnpm qa:coop:protocol [2|4]   (API ativa em 127.0.0.1:3174 e banco migrado)
import { writeFileSync } from "node:fs";
import { captureBlocker, distance, nextWaypoint, type Run } from "../packages/game-core/src/index";

const size = Number(process.argv[2] || 4),
  base = process.env.QA_API || "http://127.0.0.1:3174",
  origin = process.env.QA_ORIGIN || "http://127.0.0.1:5173",
  stamp = Date.now().toString(36);
const fail = (m: string): never => {
  throw new Error(m);
};
class Client {
  cookie = "";
  run?: Run;
  result?: { outcome: string; captured: number[]; credits: number };
  actor = 1;
  seq = 0;
  bytes = 0;
  ws?: WebSocket;
  constructor(readonly name: string, readonly species: number) {}
  async call(path: string, body?: unknown) {
    const res = await fetch(base + "/v1/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { origin, cookie: this.cookie, ...(body === undefined ? {} : { "content-type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) this.cookie = set.split(";")[0];
    const data = await res.json();
    if (!res.ok) throw new Error(path + ": " + JSON.stringify(data));
    return data;
  }
  connect(code: string) {
    return new Promise<void>((done, reject) => {
      const Socket = WebSocket as unknown as new (u: string, o: { headers: Record<string, string> }) => WebSocket;
      const ws = new Socket(base.replace("http", "ws") + `/v1/rooms/${code}/socket`, { headers: { origin, cookie: this.cookie } });
      this.ws = ws;
      ws.onmessage = (e) => {
        const m = JSON.parse(String(e.data));
        if (m.actor) this.actor = m.actor;
        if (m.seq !== undefined) this.seq = Math.max(this.seq, m.seq);
        if (m.run) this.run = { ...m.run, world: m.run.world ?? this.run?.world };
        this.bytes = Math.max(m.type === "snapshot" ? String(e.data).length : 0, this.bytes);
        if (m.type === "result") this.result = m.result;
        if (m.type === "lobby") done();
      };
      ws.onerror = () => reject(new Error("socket " + this.name));
    });
  }
  me = () => this.run?.actors.find((a) => a.id === this.actor);
  send(c: Record<string, unknown>) {
    const p = this.me();
    this.ws?.send(JSON.stringify({ version: 1, seq: ++this.seq, move: { x: 0, z: 0 }, aim: { x: p?.x ?? 0, z: (p?.z ?? 0) - 1 }, ...c }));
  }
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clients = Array.from({ length: size }, (_, i) => new Client(`qa_${stamp}_${i}`, [906, 909, 912, 906][i]));
const [host] = clients;
for (const c of clients) await c.call("register", { name: c.name, password: "qa-" + stamp + "-senha-longa" });
const { code } = await host.call("rooms", { species: host.species, public: false });
await host.connect(code);
for (const c of clients.slice(1)) {
  await c.call(`rooms/${code}/join`, { species: c.species });
  await c.connect(code);
}
for (const c of clients) await c.call(`rooms/${code}/ready`, { ready: true });
await host.call(`rooms/${code}/start`, {});
const t0 = Date.now();
let concurrent: { target: number; attempts: number; captures: number; balls: number; pending: number } | undefined, attempt: { id: number; at: number; balls: number; pending: number } | undefined, reconnected = false;
while (Date.now() - t0 < 180_000 && !clients.every((c) => c.result)) {
  await sleep(50);
  const r = host.run;
  if (!r || host.result) continue;
  if (!reconnected && r.tick > 240) {
    // Queda e volta no meio da sessão: o estado chega completo e a sequência continua.
    const last = clients[size - 1],
      before = r.tick;
    last.ws!.close();
    await sleep(600);
    last.run = undefined; // só volta a existir se o servidor reenviar tudo
    await last.connect(code);
    if (!last.run || (last.run as Run).tick <= before) fail("Reconexão sem estado atual");
    reconnected = true;
  }
  if (attempt && r.tick > attempt.at + 100 && !concurrent)
    concurrent = { target: attempt.id, attempts: size, captures: r.events.filter((e) => ["capture", "escape"].includes(e.kind) && e.to === attempt!.id).length, balls: attempt.balls - r.balls, pending: r.pending.length - attempt.pending };
  const exitReady = r.progress >= 1;
  const prey = !attempt && r.actors.find((a) => a.team === "wild" && a.hp > 0 && !captureBlocker(a) && clients.every((c) => c.me() && distance(c.me()!, a) < 5));
  if (prey) {
    attempt = { id: prey.id, at: r.tick, balls: r.balls, pending: r.pending.length };
    for (const c of clients) c.send({ capture: true });
    continue;
  }
  for (const c of clients) {
    const p = c.me();
    if (!p || p.hp <= 0 || !c.run) continue;
    const goal = exitReady ? r.world.exit : r.world.objective,
      near = distance(p, goal),
      to = nextWaypoint(r.world, p, goal),
      go = near > 1.6 ? { x: Math.max(-1, Math.min(1, to.x - p.x)), z: Math.max(-1, Math.min(1, to.z - p.z)) } : { x: 0, z: 0 };
    const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0).sort((a, b) => distance(a, p) - distance(b, p))[0];
    // Antes da captura combinada, poupa quem já está fraco.
    const spare = !attempt && foe && !foe.boss && !captureBlocker(foe);
    c.send({ move: spare && distance(p, foe) < 4.5 ? { x: 0, z: 0 } : spare && distance(p, foe) < 9 ? { x: Math.sign(foe.x - p.x), z: Math.sign(foe.z - p.z) } : go, aim: foe ? { x: foe.x, z: foe.z } : goal, autoAttack: !spare, skill: !spare && !!foe && distance(foe, p) < 7, dodge: p.hp < 60, interact: near < 2.8 && r.phase === "active" });
  }
}
await sleep(300);
const profiles = await Promise.all(clients.map((c) => c.call("profile")));
const report = {
  date: new Date().toISOString(), clients: size, seconds: Math.round((Date.now() - t0) / 1000), outcome: host.result?.outcome, captured: host.result?.captured, reconnected, maxSnapshotBytes: host.bytes, concurrentCapture: concurrent,
  sameResult: clients.every((c) => JSON.stringify(c.result) === JSON.stringify(host.result)),
  profiles: profiles.map((p) => ({ credits: p.credits, history: p.history?.length })),
};
console.log(JSON.stringify(report));
for (const c of clients) c.ws?.close();
if (report.outcome !== "success" || !reconnected || !report.sameResult) fail("Sessão não concluída corretamente");
if (!concurrent || concurrent.captures !== 1 || concurrent.balls !== 1 || concurrent.pending > 1) fail("Captura concorrente duplicada ou não exercitada");
if (report.profiles.some((p) => p.credits !== host.result!.credits)) fail("Recompensa persistida diverge do resultado");
writeFileSync(new URL(`../docs/qa/coop-protocol-${size}.json`, import.meta.url), JSON.stringify(report, null, 2));
process.exit(0);
