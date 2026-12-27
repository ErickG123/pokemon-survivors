import { randomBytes, randomUUID } from "node:crypto";
import type { WebSocket } from "ws";
import {
  createCoopRun,
  step,
  type Command,
  type World,
} from "../../../../../../packages/game-core/src/index";
import { starters } from "../../../../../../packages/game-content/src/index";
import worldData from "../../../../../../apps/web/src/world.json";
import { BadRequestError } from "../../../shared/errors";
import { ExpeditionsRepository } from "../../expeditions/infrastructure/expeditions.repository";
import {
  idleCommand,
  type Room,
  type RoomInfo,
  type RoomMember,
} from "../domain/room.types";

const defaultWorld = worldData as unknown as World;

function toInfo(r: Room): RoomInfo {
  return {
    code: r.code,
    host: r.host,
    public: r.public,
    daily: r.daily,
    started: !!r.run,
    members: r.members.map((m) => ({
      user: m.user,
      species: m.species,
      ready: m.ready,
      connected: !!m.socket,
    })),
  };
}

function createMember(user: string, species: number): RoomMember {
  if (!starters.includes(species)) {
    throw new BadRequestError("Espécie inválida");
  }
  return {
    user,
    species,
    ready: false,
    seq: 0,
    command: idleCommand(),
    lastInput: 0,
  };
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
    private readonly world: World = defaultWorld,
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
  ): RoomInfo {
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
      members: [createMember(user, species)],
      updated: Date.now(),
    };
    this.rooms.set(code, room);
    return toInfo(room);
  }

  joinRoom(code: string, user: string, species: number): RoomInfo {
    const r = this.roomFor(code);
    if (r.members.some((m) => m.user === user)) return toInfo(r);
    if (
      r.run ||
      r.members.length >= 4 ||
      [...this.rooms.values()].some((v) =>
        v.members.some((m) => m.user === user),
      )
    ) {
      throw new BadRequestError("Entrada indisponível");
    }
    r.members.push(createMember(user, species));
    r.updated = Date.now();
    broadcast(r, { type: "lobby", room: toInfo(r) });
    return toInfo(r);
  }

  readyRoom(code: string, user: string, ready: boolean): RoomInfo {
    const r = this.roomFor(code, user);
    if (r.run) throw new BadRequestError("Sala iniciada");
    r.members.find((m) => m.user === user)!.ready = ready;
    broadcast(r, { type: "lobby", room: toInfo(r) });
    return toInfo(r);
  }

  leaveRoom(code: string, user: string): { ok: boolean } {
    const r = this.roomFor(code, user);
    if (r.run) throw new BadRequestError("Sessão em andamento");
    r.members = r.members.filter((m) => m.user !== user);
    if (!r.members.length) {
      this.rooms.delete(code);
    } else {
      if (r.host === user) r.host = r.members[0].user;
      broadcast(r, { type: "lobby", room: toInfo(r) });
    }
    return { ok: true };
  }

  startRoom(code: string, user: string): RoomInfo {
    const r = this.roomFor(code, user);
    if (
      r.host !== user ||
      r.run ||
      r.members.length < 2 ||
      r.members.some((m) => !m.ready || !m.socket)
    ) {
      throw new BadRequestError("Sala não está pronta");
    }
    r.id = randomUUID();
    const runWorld = r.daily
      ? { ...this.world, seed: Number(r.daily.replaceAll("-", "")) }
      : this.world;
    r.run = createCoopRun(
      runWorld,
      r.members.map((m) => m.species),
    );
    broadcast(r, { type: "start", version: 1, room: toInfo(r), run: r.run });

    r.timer = setInterval(() => {
      const run = r.run!;
      if (run.choices) step(run, { ...idleCommand(), upgrade: 0 });
      const commands: Record<number, Command> = {};
      r.members.forEach((m, i) => {
        commands[i + 1] =
          Date.now() - m.lastInput < 250 ? m.command : idleCommand();
        m.command = {
          ...m.command,
          dodge: false,
          interact: false,
          capture: false,
        };
      });
      step(run, idleCommand(), commands);
      if (run.tick % 6 === 0) {
        broadcast(r, {
          type: "snapshot",
          version: 1,
          ack: r.members.map((m) => m.seq),
          // O mundo não muda durante a sessão e já foi enviado em start/lobby.
          run: { ...run, world: undefined },
        });
      }
      if (run.result && !r.ending) {
        r.ending = true;
        clearInterval(r.timer);
        const result = run.result;
        void Promise.all(
          r.members.map((m) =>
            this.expeditionsRepo.awardRunRewards(
              r.id!,
              m.user,
              runWorld.seed,
              result,
              r.daily,
              run.missionId,
            ),
          ),
        )
          .then(() => broadcast(r, { type: "result", result }))
          .catch(() =>
            broadcast(r, {
              type: "error",
              message: "Falha ao consolidar resultado",
            }),
          )
          .finally(() => {
            this.rooms.delete(code);
          });
      }
    }, 1000 / 60);

    return toInfo(r);
  }

  connectSocket(code: string, user: string, socket: WebSocket): void {
    const r = this.roomFor(code, user);
    const m = r.members.find((v) => v.user === user)!;
    if (m.socket) m.socket.close();
    m.socket = socket;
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
          dodge: v.dodge === true,
          interact: v.interact === true,
          capture: v.capture === true,
        };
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
        clearInterval(r.timer);
        this.rooms.delete(code);
      }
    }
  }

  shutdown(): void {
    for (const r of this.rooms.values()) {
      clearInterval(r.timer);
      for (const m of r.members) m.socket?.close();
    }
    this.rooms.clear();
  }
}
