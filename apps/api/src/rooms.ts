import { randomBytes, randomUUID } from "node:crypto";
import type { WebSocket } from "ws";
import {
  createCoopRun,
  step,
  type Run,
  type World,
  type Command,
} from "../../../packages/game-core/src/index";
import worldData from "../../web/src/world.json";
import { starters } from "../../../packages/game-content/src/index";
import { award } from "./db";
type Member = {
  user: string;
  species: number;
  ready: boolean;
  socket?: WebSocket;
  seq: number;
  command: Command;
  lastInput: number;
};
type Room = {
  code: string;
  host: string;
  public: boolean;
  daily?: string;
  members: Member[];
  updated: number;
  run?: Run;
  id?: string;
  timer?: ReturnType<typeof setInterval>;
  ending?: boolean;
};
const rooms = new Map<string, Room>();
const world = worldData as unknown as World;
const idle = (): Command => ({ move: { x: 0, z: 0 }, aim: { x: 0, z: -1 } });
function member(user: string, species: number): Member {
  if (!starters.includes(species)) throw Error("Espécie inválida");
  return { user, species, ready: false, seq: 0, command: idle(), lastInput: 0 };
}
export function createRoom(
  user: string,
  species: number,
  publicRoom: boolean,
  daily = false,
) {
  if ([...rooms.values()].some((r) => r.members.some((m) => m.user === user)))
    throw Error("Já está em uma sala");
  let code: string;
  do {
    code = randomBytes(5).toString("hex").toUpperCase();
  } while (rooms.has(code));
  const room: Room = {
    code,
    host: user,
    public: publicRoom,
    daily: daily ? new Date().toISOString().slice(0, 10) : undefined,
    members: [member(user, species)],
    updated: Date.now(),
  };
  rooms.set(code, room);
  return info(room);
}
function info(r: Room) {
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
export function listRooms() {
  return [...rooms.values()].filter((r) => r.public && !r.run).map(info);
}
function roomFor(code: string, user?: string) {
  const r = rooms.get(code);
  if (!r || (user && !r.members.some((m) => m.user === user)))
    throw Error("Sala indisponível");
  return r;
}
export function joinRoom(code: string, user: string, species: number) {
  const r = roomFor(code);
  if (r.members.some((m) => m.user === user)) return info(r);
  if (
    r.run ||
    r.members.length >= 4 ||
    [...rooms.values()].some((v) => v.members.some((m) => m.user === user))
  )
    throw Error("Entrada indisponível");
  r.members.push(member(user, species));
  r.updated = Date.now();
  broadcast(r, { type: "lobby", room: info(r) });
  return info(r);
}
export function readyRoom(code: string, user: string, ready: boolean) {
  const r = roomFor(code, user);
  if (r.run) throw Error("Sala iniciada");
  r.members.find((m) => m.user === user)!.ready = ready;
  broadcast(r, { type: "lobby", room: info(r) });
  return info(r);
}
export function leaveRoom(code: string, user: string) {
  const r = roomFor(code, user);
  if (r.run) throw Error("Sessão em andamento");
  r.members = r.members.filter((m) => m.user !== user);
  if (!r.members.length) rooms.delete(code);
  else {
    if (r.host === user) r.host = r.members[0].user;
    broadcast(r, { type: "lobby", room: info(r) });
  }
  return { ok: true };
}
function broadcast(r: Room, data: unknown) {
  const msg = JSON.stringify(data);
  for (const m of r.members)
    if (m.socket?.readyState === 1 && m.socket.bufferedAmount < 1000000)
      m.socket.send(msg);
}
export function startRoom(code: string, user: string) {
  const r = roomFor(code, user);
  if (
    r.host !== user ||
    r.run ||
    r.members.length < 2 ||
    r.members.some((m) => !m.ready || !m.socket)
  )
    throw Error("Sala não está pronta");
  r.id = randomUUID();
  const runWorld = r.daily
    ? { ...world, seed: Number(r.daily.replaceAll("-", "")) }
    : world;
  r.run = createCoopRun(
    runWorld,
    r.members.map((m) => m.species),
  );
  broadcast(r, { type: "start", version: 1, room: info(r), run: r.run });
  r.timer = setInterval(() => {
    const run = r.run!;
    if (run.choices) step(run, { ...idle(), upgrade: 0 });
    const commands: Record<number, Command> = {};
    r.members.forEach((m, i) => {
      commands[i + 1] = Date.now() - m.lastInput < 250 ? m.command : idle();
      m.command = {
        ...m.command,
        dodge: false,
        interact: false,
        capture: false,
      };
    });
    step(run, idle(), commands);
    if (run.tick % 6 === 0)
      broadcast(r, {
        type: "snapshot",
        version: 1,
        ack: r.members.map((m) => m.seq),
        run,
      });
    if (run.result && !r.ending) {
      r.ending = true;
      clearInterval(r.timer);
      const result = run.result;
      void Promise.all(
        r.members.map((m) =>
          award(r.id!, m.user, runWorld.seed, result, r.daily),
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
          rooms.delete(code);
        });
    }
  }, 1000 / 60);
  return info(r);
}
export function connect(code: string, user: string, socket: WebSocket) {
  const r = roomFor(code, user),
    m = r.members.find((m) => m.user === user)!;
  if (m.socket) m.socket.close();
  m.socket = socket;
  r.updated = Date.now();
  socket.send(
    JSON.stringify({
      type: "lobby",
      room: info(r),
      version: 1,
      run: r.run,
      actor: r.members.indexOf(m) + 1,
      seq: m.seq,
    }),
  );
  broadcast(r, { type: "lobby", room: info(r) });
  let count = 0,
    windowStart = Date.now();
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
      const v = JSON.parse(raw.toString());
      if (
        v.version !== 1 ||
        !Number.isSafeInteger(v.seq) ||
        v.seq <= m.seq ||
        !v.move ||
        !v.aim
      )
        throw Error();
      const nums = [v.move.x, v.move.z, v.aim.x, v.aim.z];
      if (
        nums.some(
          (n) =>
            typeof n !== "number" || !Number.isFinite(n) || Math.abs(n) > 100,
        )
      )
        throw Error();
      m.seq = v.seq;
      m.lastInput = Date.now();
      m.command = {
        move: {
          x: Math.max(-1, Math.min(1, v.move.x)),
          z: Math.max(-1, Math.min(1, v.move.z)),
        },
        aim: v.aim,
        attack: v.attack === true,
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
      m.command = idle();
      r.updated = Date.now();
      broadcast(r, { type: "lobby", room: info(r) });
    }
  });
}
export function cleanup() {
  const now = Date.now();
  for (const [code, r] of rooms) {
    if (!r.run && now - r.updated > 300000) {
      for (const m of r.members) m.socket?.close();
      rooms.delete(code);
    } else if (
      r.run &&
      r.members.every((m) => !m.socket) &&
      now - Math.max(...r.members.map((m) => m.lastInput), r.updated) > 60000
    ) {
      clearInterval(r.timer);
      rooms.delete(code);
    }
  }
}
export function shutdown() {
  for (const r of rooms.values()) {
    clearInterval(r.timer);
    for (const m of r.members) m.socket?.close();
  }
  rooms.clear();
}
