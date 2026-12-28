// Coop autoritativo por protocolo real (HTTP + WebSocket + PostgreSQL), sem renderização: não depende de FPS.
// Cadeia completa: Cap. 1 na floresta, compra e mochila na conta, Cap. 2 na Trilha Norte, com melhoria escolhida e um jogador inelegível.
// Uso: pnpm qa:coop:protocol [2|4]   (API ativa em 127.0.0.1:3174 e banco migrado)
import { writeFileSync } from "node:fs";
import { pool } from "../apps/api/src/infrastructure/database/pool";
import { nextMark } from "../tests/drivers/plan";
import { captureBlocker, distance, growthOf, nextWaypoint, syncGates, stageOf, type Run } from "../packages/game-core/src/index";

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
  gains?: { credits: number; research: number; mission?: string; debut?: string; cleared?: string };
  loot: Record<string, number> = {};
  picks: string[] = [];
  /** Desfechos e lançamentos vistos ao longo da sessão; a janela de eventos do snapshot é curta. */
  log = new Map<string, { kind: string; to?: number; tick: number }>();
  answered = 0;
  /** Ticks que segurou a evolução antes de pedi-la. */
  held = 0;
  since = 0;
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
        for (const e of m.run?.events || []) if (["throw", "capture", "escape"].includes(e.kind)) this.log.set(e.kind + e.cast, e);
        if (m.run) {
          this.run = { ...m.run, world: m.run.world ?? this.run?.world };
          syncGates(this.run!);
        }
        this.bytes = Math.max(m.type === "snapshot" ? String(e.data).length : 0, this.bytes);
        if (m.type === "result") [this.result, this.gains, this.loot] = [m.result, m.gains, m.loot];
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
type Setup = { world: string; mode: string; contract: string; missionId?: string; eventId?: string };
const profileOf = (c: Client) => c.call("profile");
const act = (c: Client, action: unknown) => c.call("profile/actions", { op: crypto.randomUUID(), action });

/** Banco de QA: só repõe estoque entre sessões. */
class pgClient {
  /** Volta as linhas para a primeira forma e repõe a mochila. */
  reset = (names: string[]) => pool.query(`UPDATE profiles SET progress=progress || '{"trained":[],"mastered":[],"inventory":{"oran_berry":9,"field_kit":6},"loadout":{"oran_berry":4,"field_kit":3}}'::jsonb WHERE user_id IN (SELECT id FROM users WHERE name=ANY($1))`, [names]);
}
/** Uma sessão completa, do lobby à extração. */
async function session(crew: Client[], setup: Setup, options: { reconnect?: boolean; capture?: boolean; /** Contém o chefe do evento quando a regra permitir. */ boss?: boolean; /** Este jogador decide a própria evolução. */ chooser?: Client } = {}) {
  for (const c of crew) Object.assign(c, { run: undefined, result: undefined, gains: undefined, seq: 0, picks: [], answered: 0, held: 0, since: 0, log: new Map() });
  const [lead] = crew;
  const { code } = await lead.call("rooms", { species: lead.species, public: false, setup });
  await lead.connect(code);
  for (const c of crew.slice(1)) {
    await c.call(`rooms/${code}/join`, { species: c.species });
    await c.connect(code);
  }
  for (const c of crew) await c.call(`rooms/${code}/ready`, { ready: true });
  await lead.call(`rooms/${code}/start`, {});
  while (!crew.every((c) => c.run)) await sleep(20);
  const start = structuredClone(lead.run!) as Run,
    t0 = Date.now();
  let concurrent: { target: number; attempts: number; captures: number; throws: number; balls: number; pending: number } | undefined, attempt: { id: number; at: number; balls: number; pending: number } | undefined, reconnected = !options.reconnect, bossDrop = false;
  while (Date.now() - t0 < 240_000 && !crew.every((c) => c.result)) {
    await sleep(50);
    const r = lead.run;
    if (!r || lead.result) continue;
    if (!reconnected && r.tick > 240) {
      // Queda e volta no meio da sessão: o estado chega completo e a sequência continua.
      const last = crew[crew.length - 1],
        before = r.tick;
      last.ws!.close();
      await sleep(600);
      last.run = undefined; // só volta a existir se o servidor reenviar tudo
      await last.connect(code);
      if (!last.run || (last.run as Run).tick <= before) fail("Reconexão sem estado atual");
      reconnected = true;
    }
    if (attempt && r.tick > attempt.at + 110 && !concurrent)
      concurrent = ((seen) => ({
        target: attempt!.id, attempts: crew.length,
        // Vale o alvo que recebeu a esfera: no aperto, o núcleo escolhe o elegível mais próximo.
        captures: seen.filter((e) => e.kind !== "throw" && e.to === (seen.find((t) => t.kind === "throw" && t.tick > attempt!.at)?.to ?? attempt!.id)).length,
        throws: seen.filter((e) => e.kind === "throw" && e.tick > attempt!.at).length,
        balls: attempt!.balls - r.balls, pending: r.pending.length - attempt!.pending,
      }))([...lead.log.values()]);
    // O alvo caiu ou se afastou antes de qualquer pedido chegar: não houve tentativa, escolhe outro.
    if (concurrent && !concurrent.throws) concurrent = attempt = undefined;
    const research = r.contract === "research",
      exitReady = research ? r.progress >= 1 : r.defeated >= 5;
    // Queda no meio do chefe: o encontro não reinicia nem se duplica.
    if (options.boss && !bossDrop && r.actors.some((a) => a.boss && a.hp > 0 && a.hp < a.maxHp * 0.8)) {
      const last = crew[crew.length - 1];
      last.ws!.close();
      await sleep(500);
      await last.connect(code);
      if (last.run!.actors.filter((a) => a.boss).length !== 1) fail("Chefe duplicado na volta");
      bossDrop = true;
    }
    const prey = options.capture && !attempt && r.actors.find((a) => a.team === "wild" && a.hp > 0 && !captureBlocker(a) && crew.every((c) => c.me() && distance(c.me()!, a) < 5));
    if (prey) {
      attempt = { id: prey.id, at: r.tick, balls: r.balls, pending: r.pending.length };
      for (const c of crew) c.send({ capture: true });
      continue;
    }
    for (const c of crew) {
      const p = c.me();
      if (!p || p.hp <= 0 || !c.run) continue;
      const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0).sort((a, b) => distance(a, p) - distance(b, p))[0];
      const stage = stageOf(r),
        spot = nextMark(r, p),
        lair = stage?.boss && (stage.boss.at === "objective" ? r.world.objective : r.world.anchors![stage.boss.at]),
        boss = r.actors.find((a) => a.boss && a.conquest && a.hp > 0),
        weak = !!options.boss && !!boss && boss.hp <= boss.maxHp * boss.conquest!.maxHp;
      if (options.chooser === c && p.owed) {
        const forms = growthOf(p);
        if (forms.length) c.held = Math.max(c.held, r.tick - (c.since ||= r.tick));
      }
      const goal = spot ? spot : weak ? boss! : lair ? lair : exitReady ? r.world.exit : research || !foe ? r.world.objective : foe,
        near = distance(p, goal),
        to = nextWaypoint(r.world, p, goal),
        stop = spot || exitReady || research ? 1.5 : 3,
        go = near > stop ? { x: Math.max(-1, Math.min(1, to.x - p.x)), z: Math.max(-1, Math.min(1, to.z - p.z)) } : { x: 0, z: 0 };
      // Escolhe de propósito a última opção: provar que o servidor não decide pela primeira.
      const open = p.offers?.[0],
        pick = open && open.id !== c.answered ? { offer: open.id, upgrade: open.options.length - 1 } : {};
      if (open && open.id !== c.answered) {
        c.answered = open.id;
        c.picks.push(open.options[open.options.length - 1]);
      }
      // Antes da captura combinada, poupa quem já está fraco.
      const spare = weak || (options.capture && !attempt && foe && !foe.boss && !captureBlocker(foe));
      c.send({ move: !weak && spare && foe && distance(p, foe) < 4.5 ? { x: 0, z: 0 } : !weak && spare && foe && distance(p, foe) < 9 ? { x: Math.sign(foe.x - p.x), z: Math.sign(foe.z - p.z) } : go, aim: foe ? { x: foe.x, z: foe.z } : goal, autoAttack: !spare, skill: !spare && !!foe && distance(foe, p) < 7, dodge: p.hp < 60, ...(p.hp < p.maxHp * 0.7 ? { use: "oran_berry" } : {}), interact: near < (spot ? 2.1 : 2.8) && (exitReady || research) && r.phase === "active", ...pick, ...(weak ? { capture: true } : {}), ...(options.chooser === c ? { holdEvolve: true, ...(c.held > 180 && growthOf(p).length ? { evolve: { to: growthOf(p)[0] } } : {}) } : {}) });
    }
  }
  await sleep(200);
  const end = lead.run!;
  for (const c of crew) c.ws?.close();
  if (!crew.every((c) => c.result?.outcome === "success")) fail(`Sessão ${setup.world} não concluída: ` + JSON.stringify(crew.map((c) => c.result?.outcome)));
  const upgrades = crew.map((c) => end.actors.find((a) => a.id === c.actor)?.upgrades || {});
  // A escolha pode estar em voo no último instante; todas as demais têm de constar.
  crew.forEach((c, i) => {
    const applied = Object.values(upgrades[i]).reduce((a, b) => a + (b || 0), 0);
    if (applied < c.picks.length - 1 || c.picks.slice(0, applied).some((k) => !upgrades[i][k as keyof (typeof upgrades)[0]])) fail("Melhoria aplicada difere da escolhida");
  });
  return { start, end, seconds: Math.round((Date.now() - t0) / 1000), ticks: end.tick, concurrent, reconnected, picks: crew.map((c) => c.picks), upgrades };
}

// 1ª sessão: Cap. 1 para todos.
const first = await session(clients, { world: "forest", mode: "expedition", contract: "research", missionId: "m1-base-sinal" }, { reconnect: true, capture: true });
if (!first.concurrent) fail("A captura simultânea não chegou a acontecer: o grupo não se reuniu em volta de um alvo fraco");
if (first.concurrent!.captures !== 1 || first.concurrent!.balls !== first.concurrent!.throws || first.concurrent!.pending > first.concurrent!.throws) fail("Captura concorrente duplicada: " + JSON.stringify(first.concurrent));
const after = await Promise.all(clients.map(profileOf));
after.forEach((p, i) => {
  if (!p.campaignFlags.includes("ch1_cleared") || clients[i].gains?.mission !== "m1-base-sinal") fail("Capítulo 1 não avançou para todos");
  if (p.credits !== clients[i].result!.credits + 25) fail("Recompensa persistida diverge do resultado");
});

// Compras na conta, com tentativas inválidas.
await act(host, { type: "buy", item: "capture_orb_plus" });
await act(host, { type: "carry", item: "capture_orb_plus", quantity: 1 });
await act(host, { type: "buy", item: "clinic_prep" });
const refused = await Promise.allSettled([
  act(host, { type: "carry", item: "field_kit", quantity: 3 }),
  act(host, { type: "equip", species: 906, move: "garra-verde" }),
  host.call("rooms", { species: 906, public: false, setup: { world: "caldera", mode: "expedition", contract: "research" } }),
  host.call("rooms", { species: 906, public: false, setup: { world: "forest", mode: "expedition", contract: "research", missionId: "m2-bosque-copas" } }),
]);
if (refused.some((r) => r.status === "fulfilled")) fail("O servidor aceitou um pedido inválido");

// 2ª sessão: outro mapa e contrato; entra um jogador novo, sem o Cap. 1.
const guest = new Client(`qa_${stamp}_g`, 912);
await guest.call("register", { name: guest.name, password: "qa-" + stamp + "-senha-longa" });
const crew2 = [...clients.slice(0, size - 1), guest];
const second = await session(crew2, { world: "forest-12346", mode: "expedition", contract: "defense", missionId: "m2-bosque-copas" });
if (second.start.world.seed !== 12346 || first.start.world.seed !== 12345) fail("Mapa diferente do escolhido");
if (second.start.balls !== 7 || first.start.balls !== 5) fail("Esferas da mochila não entraram na sessão");
if (second.start.actors[0].breath !== 1 || second.start.actors[1].breath) fail("Preparo clínico no jogador errado");
const final = await Promise.all(crew2.map(profileOf));
if (final[0].inventory.clinic_prep || (final[0].inventory.capture_orb_plus || 0) !== (second.end.lootBy?.[1]?.capture_orb_plus || 0)) fail("Suprimento não foi gasto uma única vez");
if (!final[0].campaignFlags.includes("ch2_cleared")) fail("Capítulo 2 não avançou para o anfitrião");
if (final[final.length - 1].campaignFlags.length || guest.gains?.mission) fail("Jogador inelegível avançou a campanha");

// 3ª sessão: incursão em grupo. Todos chegam ao mesmo sinal e apertam juntos; cada etapa só pode contar uma vez.
await act(host, { type: "buy", item: "oran_berry", quantity: 1 });
await act(host, { type: "carry", item: "oran_berry", quantity: 1 });
const third = await session(clients, { world: "memorial", mode: "expedition", contract: "research" });
if (third.end.venture?.stage !== 2 || third.end.opened?.filter((id) => id === "gate-1").length !== 1) fail("Etapas da incursão divergentes: " + JSON.stringify(third.end.venture));
if (third.start.belts?.[1]?.oran_berry !== 1 || third.start.belts?.[2]) fail("Item de campo no jogador errado");
const explorers = await Promise.all(clients.map(profileOf));
explorers.forEach((p, i) => {
  if (!p.campaignFlags.includes("memorial_cleared") || p.clears.memorial !== 1) fail("Incursão não contou para " + i);
  if ((p.inventory.veil_essence || 0) < 2 || p.stats.coopWins !== (i < size - 1 ? 3 : 2)) fail("Recompensa única ou contagem errada: " + JSON.stringify([p.inventory, p.stats]));
  if (!Object.values(p.dex as Record<string, { seen: number }>).some((e) => e.seen > 0)) fail("Nenhum avistamento gravado");
});
// Resgate concorrente da mesma conquista: um só paga.
const purse = (await profileOf(host)).credits,
  claims = await Promise.allSettled(Array.from({ length: 5 }, () => act(host, { type: "claim", achievement: "first_expedition" })));
if (claims.filter((r) => r.status === "fulfilled").length !== 1 || (await profileOf(host)).credits !== purse + 10) fail("Conquista resgatada mais de uma vez");

// 4ª e 5ª sessões: evento em grupo. O progresso anterior é semeado direto no banco de QA; daqui em diante tudo é jogado.
const db = pool;
const marks = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared", "memorial_cleared", "veil_cleared", "echo_cleared", "wind_cleared"];
for (const c of clients)
  await db.query(
    `UPDATE profiles SET campaign_flags=$2::jsonb, progress=progress || jsonb_build_object('trained',$3::jsonb,'inventory',$4::jsonb,'loadout',$5::jsonb,'gear','{}'::jsonb) WHERE user_id=(SELECT id FROM users WHERE name=$1)`,
    [c.name, JSON.stringify(marks), JSON.stringify([906, 909, 912]), JSON.stringify({ veil_essence: 6, oran_berry: 9, field_kit: 6, capture_orb_plus: 8, stone_charm: 1 }), JSON.stringify({ oran_berry: 4, field_kit: 3, capture_orb_plus: 4 })],
  );
// Uma peça só, pedida por duas criaturas ao mesmo tempo: uma leva, a outra é recusada.
const race = await Promise.allSettled([906, 909, 912].map((species) => act(host, { type: "gear", species, item: "stone_charm" })));
if (race.filter((r) => r.status === "fulfilled").length !== 1) fail("Equipamento duplicado por pedidos simultâneos");
const worn = Number(Object.keys((await profileOf(host)).gear)[0]);
if (worn !== host.species) {
  await act(host, { type: "gear", species: worn });
  await act(host, { type: "gear", species: host.species, item: "stone_charm" });
}
const vigil = { world: "memorial", mode: "expedition", contract: "research", eventId: "shadow-vigil" };
// Convite não libera encontro restrito: com o visitante sem os marcos, a sala não começa e ninguém paga.
{
  const { code } = await host.call("rooms", { species: host.species, public: false, setup: vigil });
  await host.connect(code);
  await guest.call(`rooms/${code}/join`, { species: guest.species });
  await guest.connect(code);
  for (const c of [host, guest]) await c.call(`rooms/${code}/ready`, { ready: true });
  const denied = await host.call(`rooms/${code}/start`, {}).then(() => "", (e: Error) => e.message);
  if (!denied.includes("não pode entrar")) fail("Evento abriu para quem não tinha os marcos: " + denied);
  if ((await profileOf(host)).inventory.veil_essence !== 6) fail("Material gasto em sessão recusada");
  for (const c of [guest, host]) {
    await c.call(`rooms/${code}/leave`, {});
    c.ws?.close();
  }
}
const fourth = await session(clients, vigil, { boss: true, chooser: clients[1] });
if (fourth.start.actors[0].gear !== "stone_charm" || fourth.start.actors[0].maxHp !== fourth.start.actors[1].maxHp + 20) fail("Equipamento não entrou na sessão");
const owners = clients.filter((c) => c.result!.captured.includes(802)),
  met = await Promise.all(clients.map(profileOf));
if (owners.length !== (fourth.end.pending.includes(802) ? 1 : 0)) fail("Captura restrita foi para mais de um: " + owners.length);
met.forEach((p, i) => {
  if (p.clears["shadow-vigil"] !== 1 || clients[i].gains?.debut !== "shadow-vigil") fail("Evento não contou para " + i);
  if (p.collection.includes(802) !== owners.includes(clients[i]) || !p.dex[802]?.seen) fail("Coleção ou avistamento errado em " + i);
  const spent = i === 0 ? 3 : 0,
    found = clients[i].loot.veil_essence || 0;
  if ((p.inventory.veil_essence || 0) !== 6 - spent + found) fail(`Material cobrado errado de ${i}: ${p.inventory.veil_essence}`);
});
const fifth = await session(clients, vigil, { boss: true });
if (clients.some((c) => c.gains?.debut || c.gains?.cleared !== "shadow-vigil")) fail("Recompensa única paga duas vezes");
const again = await Promise.all(clients.map(profileOf));
if (again.some((p) => p.clears["shadow-vigil"] !== 2)) fail("Segunda conclusão não contou");

// 6ª sessão: uma incursão da V8.1, com um jogador que segura a própria evolução antes de pedi-la. Sem treino, para haver o que evoluir.
const dungeon = process.env.QA_DUNGEON || "tide",
  fresh = new pgClient();
await fresh.reset(clients.map((c) => c.name));
const sixth = await session(clients, { world: dungeon, mode: "expedition", contract: "research" }, { reconnect: true, chooser: clients[1] });
const deep = await Promise.all(clients.map(profileOf));
if (deep.some((p) => Object.keys(p.clears).length < 3)) fail("Incursão nova não contou para todos");
if (clients[1].held > 180 && sixth.end.actors[1].species === sixth.start.actors[1].species) fail("Evolução pedida não aconteceu");

const brief = (s: Awaited<ReturnType<typeof session>>) => ({ seed: s.start.world.seed, seconds: s.seconds, ticks: s.ticks, balls: s.start.balls, ...(s === first ? { reconnected: s.reconnected } : {}), concurrentCapture: s.concurrent, picks: s.picks, upgrades: s.upgrades });
const report = { date: new Date().toISOString(), clients: size, maxSnapshotBytes: host.bytes, first: brief(first), second: brief(second), venture: { seconds: third.seconds, order: third.end.venture!.order, opened: third.end.opened, seen: explorers.map((p) => Object.values(p.dex as Record<string, { seen: number }>).filter((e) => e.seen > 0).length) }, dungeon: { world: dungeon, seconds: sixth.seconds, stages: sixth.end.venture?.stage, heldEvolutionTicks: clients[1].held, evolved: sixth.end.evolved || [] }, event: { seconds: [fourth.seconds, fifth.seconds], captured: fourth.end.pending.includes(802), captors: owners.length, bossMaxHp: fourth.end.actors.find((a) => a.boss)?.maxHp, gearRace: race.length }, concurrentClaims: claims.length, refusedInvalidRequests: refused.length, ineligibleGuest: { flags: final[final.length - 1].campaignFlags, credits: final[final.length - 1].credits } };
console.log(JSON.stringify(report));
writeFileSync(new URL(`../docs/qa/coop-protocol-${size}.json`, import.meta.url), JSON.stringify(report, null, 2));
process.exit(0);
