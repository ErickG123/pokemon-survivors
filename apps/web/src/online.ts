import { useRef, useState } from "react";
import type {
  Run,
  Command,
  RunResult,
} from "../../../packages/game-core/src/index";
import { mergeEvents, syncGates } from "../../../packages/game-core/src/index";
import { newProgress, type Action, type Gains, type Progress } from "../../../packages/contracts/src/index";
import type { SessionSetup } from "../../../packages/game-content/src/worlds";
export type Room = {
  code: string;
  host: string;
  public: boolean;
  started: boolean;
  daily?: string;
  setup: SessionSetup;
  members: {
    user: string;
    species: number;
    ready: boolean;
    connected: boolean;
    eligible: boolean;
    /** O que falta para entrar no evento da sala. */
    blocked?: string;
  }[];
};
type Account = { id: string; name: string; progress: Progress };
export function useOnline(
  onRun: (r: Run) => void,
  onResult: (result: RunResult, gains: Gains | undefined, loot: Record<string, number>) => void,
) {
  const [account, setAccount] = useState<Account | null>(null),
    [room, setRoom] = useState<Room | null>(null),
    [rooms, setRooms] = useState<Room[]>([]),
    [status, setStatus] = useState("Desconectado"),
    [error, setError] = useState("");
  const socket = useRef<WebSocket | null>(null),
    seq = useRef(0),
    actor = useRef(1),
    lastWorld = useRef<Run["world"] | null>(null),
    seenEvents = useRef<Run["events"]>([]),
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
            if (!m.run.world) return;
            lastWorld.current = m.run.world;
            if (m.type === "snapshot") m.run.events = mergeEvents(seenEvents.current, m.run);
            seenEvents.current = m.run.events;
            // Portões abertos no servidor também deixam de barrar a leitura de alcance desta tela.
            syncGates(m.run);
            lastWorld.current = m.run.world;
            m.run.active = actor.current - 1;
            runCallback.current(m.run);
          }
        }
        if (m.type === "result") {
          setStatus("Concluído");
          resultCallback.current(m.result, m.gains, m.loot || {});
          close();
          void reload();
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

  /** O servidor é a fonte do progresso da conta; a tela só mostra o que ele devolve. */
  async function reload() {
    const p = await request("profile");
    setAccount({ id: p.id, name: p.name, progress: { ...newProgress(), ...p } });
  }
  async function act(a: Action) {
    await action(async () => {
      const progress = await request("profile/actions", { op: crypto.randomUUID?.() || Date.now().toString(36) + "-" + Math.random().toString(36).slice(2), action: a });
      setAccount((v) => v && { ...v, progress });
    });
  }

  async function restore() {
    await action(async () => {
      const res = await fetch("/v1/profile");
      if (res.status === 401) return;
      if (!res.ok) throw Error("Serviço online indisponível");
      const p = await res.json();
      setAccount({ id: p.id, name: p.name, progress: { ...newProgress(), ...p } });
      setStatus("Conta conectada");
      const c = sessionStorage.getItem("expeditions-room");
      if (c) connect(c);
    });
  }
  async function auth(name: string, password: string, register: boolean) {
    await action(async () => {
      await request(register ? "register" : "login", {
        name,
        password,
      });
      await reload();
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
  async function create(species: number, publicRoom: boolean, daily: boolean, setup: SessionSetup) {
    await action(async () => {
      const r = await request("rooms", { species, public: publicRoom, daily, setup });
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
  async function changeSetup(setup: SessionSetup) {
    await action(async () => setRoom(await request("rooms/" + code.current + "/setup", setup)));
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
    changeSetup,
    act,
    join,
    roomAction,
    refresh,
    send,
    close,
  };
}
