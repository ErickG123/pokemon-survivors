import { randomBytes, randomInt, randomUUID } from "node:crypto";
import type { WebSocket } from "ws";
import {
  capturedBy,
  createExpedition,
  factsOf,
  takeHome,
  finish,
  step,
  wire,
  type Command,
  type World,
} from "../../../../../../packages/game-core/src/index";
import { species as speciesOf } from "../../../../../../packages/game-content/src/index";
import { defaultSetup, missionProblem, setupProblem, ventureProblem, type SessionSetup } from "../../../../../../packages/game-content/src/worlds";
import { equippedMove, newProgress, Rejected, startForm, type Progress, type RunResult } from "../../../../../../packages/contracts/src/index";
import forest from "../../../../../../apps/web/src/world.json";
import forestNorth from "../../../../../../apps/web/src/forest-12346.json";
import forestSouth from "../../../../../../apps/web/src/forest-12347.json";
import coast from "../../../../../../apps/web/src/coast.json";
import baseAmbar from "../../../../../../apps/web/src/base-ambar.json";
import caldera from "../../../../../../apps/web/src/caldera.json";
import observatory from "../../../../../../apps/web/src/observatory.json";
import memorial from "../../../../../../apps/web/src/memorial.json";
import veil from "../../../../../../apps/web/src/veil.json";
import echo from "../../../../../../apps/web/src/echo.json";
import tide from "../../../../../../apps/web/src/tide.json";
import ember from "../../../../../../apps/web/src/ember.json";
import wind from "../../../../../../apps/web/src/wind.json";
import horizon from "../../../../../../apps/web/src/horizon.json";
import { BadRequestError } from "../../../shared/errors";
import { ProgressRepository } from "../../players/infrastructure/progress.repository";
import { ExpeditionsRepository } from "../../expeditions/infrastructure/expeditions.repository";
import {
  idleCommand,
  type Room,
  type RoomInfo,
  type RoomMember,
} from "../domain/room.types";

const worlds = {
  forest,
  "forest-12346": forestNorth,
  "forest-12347": forestSouth,
  coast,
  "base-ambar": baseAmbar,
  caldera,
  observatory,
  memorial,
  veil,
  echo,
  tide,
  ember,
  wind,
  horizon,
} as unknown as Record<string, World>;
/** Sem conexão por este tempo, a criatura passa a seguir o grupo em vez de travar a extração. */
const ABSENT_MS = 3000;
/** Fração da sessão que o jogador precisa estar conectado para receber recompensa. */
const MIN_PRESENCE = 0.5;

const missionIssue = (s: SessionSetup, flags: string[]) =>
  missionProblem(s.missionId || "", { seed: worlds[s.world].seed, contract: s.contract, mode: s.mode }, flags);

/** O que falta a este participante para entrar no evento da sala. Convite não libera encontro restrito. */
const eventIssue = (s: SessionSetup, flags: string[]) => (s.eventId ? ventureProblem(s.eventId, s.world, flags, true) : undefined);

function toInfo(r: Room): RoomInfo {
  return {
    code: r.code,
    host: r.host,
    public: r.public,
    daily: r.daily,
    started: !!r.run,
    setup: r.setup,
    members: r.members.map((m) => ({
      user: m.user,
      species: m.species,
      ready: m.ready,
      connected: !!m.socket,
      eligible: !!r.setup.missionId && !missionIssue(r.setup, m.flags),
      blocked: eventIssue(r.setup, m.flags),
    })),
  };
}

function createMember(user: string, species: number, progress: Progress): RoomMember {
  if (!speciesOf(species) || !progress.collection.includes(species)) {
    throw new BadRequestError("Espécie inválida");
  }
  return {
    user,
    species,
    ready: false,
    seq: 0,
    command: idleCommand(),
    lastInput: 0,
    flags: progress.campaignFlags,
    present: 0,
  };
}

/** O resultado é idempotente por sessão, então repetir após uma falha passageira do banco é seguro. */
async function retry<T>(work: () => Promise<T>, left = 3): Promise<T> {
  try {
    return await work();
  } catch (err) {
    if (left <= 1) throw err;
    await new Promise((done) => setTimeout(done, 400));
    return retry(work, left - 1);
  }
}

function broadcast(r: Room, data: unknown) {
  const msg = JSON.stringify(data);
  for (const m of r.members) {
    if (m.socket?.readyState === 1 && m.socket.bufferedAmount < 1_000_000) {
      m.socket.send(msg);
    }
  }
}

export class RoomService {
  private readonly rooms = new Map<string, Room>();

  constructor(
    private readonly expeditionsRepo = new ExpeditionsRepository(),
    private readonly progressRepo = new ProgressRepository(),
  ) {}

  private roomFor(code: string, user?: string): Room {
    const r = this.rooms.get(code);
    if (!r || (user && !r.members.some((m) => m.user === user))) {
      throw new BadRequestError("Sala indisponível");
    }
    return r;
  }

  listPublicRooms(): RoomInfo[] {
    return [...this.rooms.values()]
      .filter((r) => r.public && !r.run)
      .map(toInfo);
  }

  createRoom(
    user: string,
    species: number,
    publicRoom: boolean,
    daily = false,
    progress: Progress = newProgress(),
    wanted: SessionSetup = defaultSetup,
  ): RoomInfo {
    // O desafio diário é igual para todos: região e contrato fixos, sem missão.
    const setup = daily ? defaultSetup : { ...wanted };
    const problem = setupProblem(setup, progress.campaignFlags);
    if (problem) throw new BadRequestError(problem);
    if (
      [...this.rooms.values()].some((r) =>
        r.members.some((m) => m.user === user),
      )
    ) {
      throw new BadRequestError("Já está em uma sala");
    }
    let code: string;
    do {
      code = randomBytes(5).toString("hex").toUpperCase();
    } while (this.rooms.has(code));
    const room: Room = {
      code,
      host: user,
      public: publicRoom,
      daily: daily ? new Date().toISOString().slice(0, 10) : undefined,
      setup,
      members: [createMember(user, species, progress)],
      updated: Date.now(),
    };
    this.rooms.set(code, room);
    return toInfo(room);
  }

  joinRoom(code: string, user: string, species: number, progress: Progress = newProgress()): RoomInfo {
    const r = this.roomFor(code);
    if (r.members.some((m) => m.user === user)) return toInfo(r);
    if (
      r.run ||
      r.starting ||
      r.members.length >= 4 ||
      [...this.rooms.values()].some((v) =>
        v.members.some((m) => m.user === user),
      )
    ) {
      throw new BadRequestError("Entrada indisponível");
    }
    r.members.push(createMember(user, species, progress));
    r.updated = Date.now();
    broadcast(r, { type: "lobby", room: toInfo(r) });
    return toInfo(r);
  }

  /** O anfitrião muda a sessão; todos confirmam de novo. */
  setupRoom(code: string, user: string, setup: SessionSetup, flags: string[]): RoomInfo {
    const r = this.roomFor(code, user);
    if (r.host !== user) throw new BadRequestError("Só o anfitrião escolhe a sessão");
    if (r.run || r.starting) throw new BadRequestError("Sala iniciada");
    if (r.daily) throw new BadRequestError("O desafio diário tem sessão fixa");
    const problem = setupProblem(setup, flags);
    if (problem) throw new BadRequestError(problem);
    r.setup = { ...setup };
    for (const m of r.members) m.ready = false;
    r.updated = Date.now();
    broadcast(r, { type: "lobby", room: toInfo(r) });
    return toInfo(r);
  }

  readyRoom(code: string, user: string, ready: boolean): RoomInfo {
    const r = this.roomFor(code, user);
    if (r.run || r.starting) throw new BadRequestError("Sala iniciada");
    r.members.find((m) => m.user === user)!.ready = ready;
    broadcast(r, { type: "lobby", room: toInfo(r) });
    return toInfo(r);
  }

  leaveRoom(code: string, user: string): { ok: boolean } {
    const r = this.roomFor(code, user);
    if (r.run || r.starting) throw new BadRequestError("Sessão em andamento");
    r.members = r.members.filter((m) => m.user !== user);
    if (!r.members.length) {
      this.rooms.delete(code);
    } else {
      if (r.host === user) r.host = r.members[0].user;
      broadcast(r, { type: "lobby", room: toInfo(r) });
    }
    return { ok: true };
  }

  async startRoom(code: string, user: string): Promise<RoomInfo> {
    const r = this.roomFor(code, user);
    if (
      r.host !== user ||
      r.run ||
      r.starting ||
      r.members.length < 2 ||
      r.members.some((m) => !m.ready || !m.socket)
    ) {
      throw new BadRequestError("Sala não está pronta");
    }
    const barred = r.members.find((m) => eventIssue(r.setup, m.flags));
    if (barred) throw new BadRequestError(`Um participante ainda não pode entrar. ${eventIssue(r.setup, barred.flags)}`);
    r.starting = true;
    const id = randomUUID();
    try {
      // Progresso relido do banco: nada do que o cliente informou no lobby define técnica, mochila ou capítulo.
      const crew = await this.progressRepo.departAll(id, r.members.map((m) => m.user), r.setup.mode, r.setup.eventId ? { eventId: r.setup.eventId, host: r.host } : undefined);
      try {
        for (const m of r.members) {
          m.flags = crew[m.user].progress.campaignFlags;
          m.supplies = crew[m.user].supplies;
        }
        const problem = setupProblem(r.setup, r.members.find((m) => m.user === user)!.flags);
        if (problem) throw new BadRequestError(problem);
        const base = worlds[r.setup.world];
        const world = r.daily ? { ...base, seed: Number(r.daily.replaceAll("-", "")) } : base;
        const run = createExpedition(world, {
          coop: true,
          team: r.members.map((m) => startForm(crew[m.user].progress, m.species)),
          moves: r.members.map((m) => equippedMove(crew[m.user].progress, m.species)),
          supplies: r.members.map((m) => m.supplies!),
          mode: r.setup.mode,
          contract: r.setup.contract,
          missionId: r.setup.missionId,
          eventId: r.setup.eventId,
          gear: r.members.map((m) => crew[m.user].progress.gear[m.species]),
          // No desafio diário todos recebem a mesma fauna; fora dele, cada sessão varia.
          salt: r.daily ? 0 : randomInt(2 ** 32),
          flags: r.members.find((m) => m.user === user)!.flags,
        });
        run.id = id;
        r.id = id;
        r.run = run;
      } catch (err) {
        await this.progressRepo.refundRun(id);
        throw err;
      }
    } catch (err) {
      if (err instanceof Rejected) throw new BadRequestError(err.message);
      throw err;
    } finally {
      r.starting = false;
    }
    const now = Date.now();
    for (const m of r.members) if (!m.socket) m.leftAt = now;
    broadcast(r, { type: "start", version: 1, room: toInfo(r), run: r.run });
    r.timer = setInterval(() => this.tick(r), 1000 / 60);
    return toInfo(r);
  }

  private tick(r: Room): void {
    const run = r.run!,
      now = Date.now(),
      commands: Record<number, Command> = {};
    r.members.forEach((m, i) => {
      if (m.socket) m.present++;
      // Ausente: sem comando, a criatura acompanha e ajuda quem ficou.
      if (!m.socket && now - (m.leftAt ?? now) > ABSENT_MS) return;
      const c = now - m.lastInput < 250 ? m.command : idleCommand();
      commands[i + 1] = m.choice ? { ...c, offer: m.choice.offer, upgrade: m.choice.index } : c;
      m.choice = undefined;
      m.command = {
        ...m.command,
        dodge: false,
        interact: false,
        capture: false,
        use: undefined,
        evolve: undefined,
      };
    });
    // Quem lidera a formação e atrai os encontros precisa estar presente.
    const party = run.actors.filter((a) => a.team === "party");
    if (!commands[party[run.active]?.id]) {
      const lead = party.findIndex((a) => a.hp > 0 && commands[a.id]);
      if (lead >= 0) run.active = lead;
    }
    step(run, idleCommand(), commands);
    if (run.tick % 6 === 0) {
      broadcast(r, {
        type: "snapshot",
        version: 1,
        ack: r.members.map((m) => m.seq),
        run: wire(run),
      });
    }
    if (run.result && !r.ending) {
      clearInterval(r.timer);
      void this.settleRoom(r, run.result);
    }
  }

  /** Cada participante recebe pelo próprio progresso: missão só para quem pode, coleta de quem pegou, tônico de quem levou. */
  private async settleRoom(r: Room, result: RunResult): Promise<void> {
    if (r.ending) return;
    r.ending = true;
    const run = r.run!;
    try {
      await Promise.all(
        r.members.map(async (m, i) => {
          const took = m.present >= run.tick * MIN_PRESENCE;
          const own: RunResult = {
            ...result,
            team: [m.species],
            captured: result.outcome === "success" ? capturedBy(run, i + 1) : [],
            facts: factsOf(run, i + 1),
            ...(m.supplies?.research_tonic ? { tonic: true } : {}),
            ...(took ? {} : { outcome: "abandon", captured: [], credits: 0, research: 0, facts: undefined, venture: undefined }),
          };
          const loot = takeHome(run, i + 1);
          const gains = await retry(() => this.expeditionsRepo.settleRun(m.user, own, loot, r.daily));
          if (m.socket?.readyState === 1) m.socket.send(JSON.stringify({ type: "result", result: own, gains, loot }));
        }),
      );
    } catch {
      broadcast(r, { type: "error", message: "Falha ao consolidar resultado" });
    } finally {
      this.rooms.delete(r.code);
    }
  }

  connectSocket(code: string, user: string, socket: WebSocket): void {
    const r = this.roomFor(code, user);
    const m = r.members.find((v) => v.user === user)!;
    if (m.socket) m.socket.close();
    m.socket = socket;
    m.leftAt = undefined;
    r.updated = Date.now();
    socket.send(
      JSON.stringify({
        type: "lobby",
        room: toInfo(r),
        version: 1,
        run: r.run,
        actor: r.members.indexOf(m) + 1,
        seq: m.seq,
      }),
    );
    broadcast(r, { type: "lobby", room: toInfo(r) });

    let count = 0;
    let windowStart = Date.now();
    socket.on("message", (raw) => {
      if (Date.now() - windowStart > 1000) {
        count = 0;
        windowStart = Date.now();
      }
      if (++count > 90) {
        socket.close(1008);
        return;
      }
      try {
        const v = JSON.parse(raw.toString()) as {
          version?: unknown;
          seq?: unknown;
          move?: { x?: unknown; z?: unknown };
          aim?: { x?: unknown; z?: unknown };
          attack?: unknown;
          autoAttack?: unknown;
          skill?: unknown;
          dodge?: unknown;
          interact?: unknown;
          capture?: unknown;
          use?: unknown;
          evolve?: { to?: unknown };
          holdEvolve?: unknown;
          offer?: unknown;
          upgrade?: unknown;
        };
        if (
          v.version !== 1 ||
          typeof v.seq !== "number" ||
          !Number.isSafeInteger(v.seq) ||
          v.seq <= m.seq ||
          !v.move ||
          !v.aim
        ) {
          throw new Error();
        }
        const nums = [v.move.x, v.move.z, v.aim.x, v.aim.z];
        if (
          nums.some(
            (n) =>
              typeof n !== "number" || !Number.isFinite(n) || Math.abs(n) > 100,
          )
        ) {
          throw new Error();
        }
        m.seq = v.seq;
        m.lastInput = Date.now();
        m.command = {
          move: {
            x: Math.max(-1, Math.min(1, v.move.x as number)),
            z: Math.max(-1, Math.min(1, v.move.z as number)),
          },
          aim: { x: v.aim.x as number, z: v.aim.z as number },
          attack: v.attack === true,
          autoAttack: v.autoAttack === true,
          skill: v.skill === true,
          // Duas mensagens podem chegar no mesmo tick; ações de um toque não se perdem.
          dodge: v.dodge === true || m.command.dodge,
          interact: v.interact === true || m.command.interact,
          capture: v.capture === true || m.command.capture,
          // Só o nome do item: existência, posse e efeito são conferidos pelo núcleo.
          use: typeof v.use === "string" && v.use.length <= 40 ? v.use : m.command.use,
          // Cada um só decide pela própria criatura; se a forma vale, quem confere é o núcleo.
          evolve: Number.isSafeInteger(v.evolve?.to) ? { actor: r.members.indexOf(m) + 1, to: v.evolve!.to as number } : m.command.evolve,
          holdEvolve: v.holdEvolve === true,
        };
        if (Number.isSafeInteger(v.offer) && [0, 1, 2].includes(v.upgrade as number))
          m.choice = { offer: v.offer as number, index: v.upgrade as number };
      } catch {
        socket.send(
          JSON.stringify({ type: "error", message: "Comando inválido" }),
        );
      }
    });

    socket.on("close", () => {
      if (m.socket === socket) {
        m.socket = undefined;
        m.command = idleCommand();
        m.leftAt = Date.now();
        r.updated = Date.now();
        broadcast(r, { type: "lobby", room: toInfo(r) });
      }
    });
  }

  cleanup(): void {
    const now = Date.now();
    for (const [code, r] of this.rooms) {
      if (!r.run && now - r.updated > 300_000) {
        for (const m of r.members) m.socket?.close();
        this.rooms.delete(code);
      } else if (
        r.run &&
        r.members.every((m) => !m.socket) &&
        now - Math.max(...r.members.map((m) => m.lastInput), r.updated) > 60_000
      ) {
        // Todos saíram e ninguém voltou: abandono, com a mochila já gasta.
        clearInterval(r.timer);
        void this.settleRoom(r, r.run.result || finish(r.run, "abandon"));
      }
    }
  }

  async shutdown(): Promise<void> {
    const open = [...this.rooms.values()].filter((r) => r.run && !r.ending);
    for (const r of this.rooms.values()) {
      clearInterval(r.timer);
      r.ending = true;
      for (const m of r.members) m.socket?.close();
    }
    this.rooms.clear();
    // Encerrar o servidor não custa suprimento a ninguém.
    for (const r of open) await this.progressRepo.refundRun(r.id!);
  }
}
