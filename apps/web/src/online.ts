import { useRef, useState } from "react";
import type {
  Run,
  Command,
  RunResult,
} from "../../../packages/game-core/src/index";
import world from "./world.json";
type Room = {
  code: string;
  host: string;
  public: boolean;
  started: boolean;
  daily?: string;
  members: {
    user: string;
    species: number;
    ready: boolean;
    connected: boolean;
  }[];
};
type Account = { id: string; name: string; credits?: number };
export function useOnline(
  onRun: (r: Run) => void,
  onResult: (result: RunResult) => void,
) {
  const [account, setAccount] = useState<Account | null>(null),
    [room, setRoom] = useState<Room | null>(null),
    [rooms, setRooms] = useState<Room[]>([]),
    [status, setStatus] = useState("Desconectado"),
    [error, setError] = useState("");
  const socket = useRef<WebSocket | null>(null),
    seq = useRef(0),
    actor = useRef(1),
    lastWorld = useRef<unknown>(world),
    code = useRef(""),
    retry = useRef<ReturnType<typeof setTimeout> | null>(null),
    intentional = useRef(false),
    runCallback = useRef(onRun),
    resultCallback = useRef(onResult);
  runCallback.current = onRun;
  resultCallback.current = onResult;
  async function request(path: string, body?: unknown) {
    const res = await fetch("/v1/" + path, {
      method: body === undefined ? "GET" : "POST",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "Falha na conexão");
    return data;
  }
  async function action(fn: () => Promise<void>) {
    try {
      setError("");
      await fn();
    } catch (e) {
      setError(String((e as Error).message));
    }
  }
  function close() {
    intentional.current = true;
    if (retry.current) clearTimeout(retry.current);
    socket.current?.close();
    socket.current = null;
    code.current = "";
    sessionStorage.removeItem("expeditions-room");
    setRoom(null);
    setStatus("Desconectado");
  }
  function connect(c: string) {
    if (retry.current) clearTimeout(retry.current);
    intentional.current = true;
    socket.current?.close();
    code.current = c;
    sessionStorage.setItem("expeditions-room", c);
    intentional.current = false;
    const ws = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") +
        location.host +
        "/v1/rooms/" +
        c +
        "/socket",
    );
    socket.current = ws;
    ws.onopen = () => setStatus("Conectado");
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(e.data);
        if (m.type === "lobby") {
          setRoom(m.room);
          if (m.actor) actor.current = m.actor;
          if (m.seq !== undefined) seq.current = m.seq;
        }
        if (
          m.type === "start" ||
          m.type === "snapshot" ||
          (m.type === "lobby" && m.run)
        ) {
          if (m.run) {
            // Snapshots omitem o mundo: vale o recebido ao entrar na sessão.
            m.run.world ??= lastWorld.current;
            lastWorld.current = m.run.world;
            m.run.active = actor.current - 1;
            runCallback.current(m.run);
          }
        }
        if (m.type === "result") {
          setStatus("Concluído");
          resultCallback.current(m.result);
          close();
        }
        if (m.type === "error") setError(m.message);
      } catch {
        setError("Mensagem de rede inválida");
      }
    };
    ws.onclose = () => {
      if (socket.current !== ws || intentional.current) return;
      setStatus("Reconectando");
      retry.current = setTimeout(() => {
        if (code.current) connect(code.current);
      }, 2000);
    };
    ws.onerror = () => setStatus("Falha de conexão");
  }

  async function restore() {
    await action(async () => {
      const res = await fetch("/v1/profile");
      if (res.status === 401) return;
      if (!res.ok) throw Error("Serviço online indisponível");
      const p = await res.json();
      setAccount({ id: p.id, name: p.name, credits: p.credits });
      setStatus("Conta conectada");
      const c = sessionStorage.getItem("expeditions-room");
      if (c) connect(c);
    });
  }
  async function auth(name: string, password: string, register: boolean) {
    await action(async () => {
      const data = await request(register ? "register" : "login", {
        name,
        password,
      });
      setAccount({ id: data.id, name });
      setStatus("Conta conectada");
    });
  }
  async function logout() {
    await action(async () => {
      close();
      await request("logout", {});
      setAccount(null);
    });
  }
  async function create(species: number, publicRoom: boolean, daily = false) {
    await action(async () => {
      const r = await request("rooms", { species, public: publicRoom, daily });
      setRoom(r);
      connect(r.code);
    });
  }
  async function join(c: string, species: number) {
    await action(async () => {
      const r = await request("rooms/" + c.toUpperCase() + "/join", {
        species,
      });
      setRoom(r);
      connect(r.code);
    });
  }
  async function roomAction(kind: "ready" | "start" | "leave", ready = false) {
    await action(async () => {
      const r = await request(
        "rooms/" + code.current + "/" + kind,
        kind === "ready" ? { ready } : {},
      );
      if (kind === "leave") close();
      else if (kind === "ready") setRoom(r);
    });
  }
  async function refresh() {
    await action(async () => {
      setRooms((await request("rooms")).rooms);
    });
  }
  function send(c: Command) {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(
        JSON.stringify({ ...c, version: 1, seq: ++seq.current }),
      );
  }
  async function ranking(daily = false) {
    return request(daily ? "daily-ranking" : "rankings");
  }
  async function optIn(enabled: boolean) {
    await action(async () => {
      await request("ranking-opt-in", { enabled });
    });
  }
  return {
    ranking,
    optIn,
    account,
    room,
    rooms,
    status,
    error,
    setError,
    restore,
    auth,
    logout,
    create,
    join,
    roomAction,
    refresh,
    send,
    close,
  };
}
