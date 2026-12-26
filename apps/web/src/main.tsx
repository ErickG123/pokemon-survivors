import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { WorldRenderer } from "../../../packages/renderer/src/index";
import {
  createRun,
  createMode,
  step,
  FixedClock,
  finish,
  type Mode,
  reroll,
  upgradeLabels,
  type Run,
  type Command,
  type World,
  type Point,
} from "../../../packages/game-core/src/index";
import {
  names,
  technique,
  evolution,
  playable,
  species,
} from "../../../packages/game-content/src/index";
import {
  newProfile,
  consolidate,
  defaults,
  validateProfile,
  type Profile,
} from "../../../packages/contracts/src/index";
import { loadProfile, saveProfile } from "./storage";
import worldData from "./world.json";
import coastData from "./coast.json";
import forest2 from "./forest-12346.json";
import forest3 from "./forest-12347.json";
import "./style.css";
import { useOnline } from "./online";
import { OnlinePanel } from "./OnlinePanel";
import credits from "../../../packages/game-content/data/credits.json";
import spriteData from "../../../packages/game-content/data/sprites.json";
import { FieldMap } from "./FieldMap";
import { unlockAudio, sound } from "./audio";
import { groundingTrack } from "../../../packages/game-core/src/grounding-track";
const worlds = [worldData, forest2, forest3, coastData] as unknown as World[];
const files = ["forest", "forest-12346", "forest-12347", "coast"];

type Screen =
  | "online"
  | "title"
  | "hub"
  | "collection"
  | "settings"
  | "help"
  | "game"
  | "result"
  | "lab";
const labels: Record<number, string> = names;
const keyLabel = (key: string) =>
  key === "Space"
    ? "Espaço"
    : key.replace(/^Key|^Digit/, "").replace(/^Arrow/, "");
const initialAim: Point = { x: -3, z: 20 };
function Portrait({
  id,
  animated = false,
}: {
  id: number;
  animated?: boolean;
}) {
  const a = (
    spriteData.species as Record<
      string,
      {
        animations: {
          Idle: {
            file: string;
            width: number;
            height: number;
            frames: number;
            visibleHeight: number;
          };
        };
      }
    >
  )[id]?.animations.Idle;
  if (!a) return <span className="portrait" />;
  const size = 34,
    scale = size / a.visibleHeight;
  return (
    <span
      className={"portrait " + (animated ? "animated" : "")}
      aria-hidden="true"
    >
      <i
        style={
          {
            width: a.width * scale,
            height: a.height * scale,
            backgroundImage: `url(/sprites/${a.file})`,
            backgroundSize: `${a.frames * 100}% 800%`,
            "--frames": a.frames,
            "--end":
              (a.frames > 1 ? (100 * a.frames) / (a.frames - 1) : 0) + "%",
          } as React.CSSProperties
        }
      />
    </span>
  );
}
function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    renderer = useRef<WorldRenderer | null>(null),
    run = useRef<Run | null>(null);
  const screenRef = useRef<Screen>("title"),
    pausedRef = useRef(false),
    keys = useRef(new Set<string>()),
    once = useRef(new Set<string>()),
    aim = useRef<Point>(initialAim),
    mouseDown = useRef(false);
  const labRun = useRef<Run | null>(null);
  const [labSpecies, setLabSpecies] = useState(906),
    [labPose, setLabPose] = useState("idle"),
    [labDir, setLabDir] = useState(0),
    [metrics, setMetrics] = useState("");
  const labFrozen = useRef(false);
  const [frozen, setFrozen] = useState(false);
  const [track, setTrack] = useState(false);
  const [labOverlay, setLabOverlay] = useState(true);
  const [groundDebug, setGroundDebug] = useState(false);
  const [labAngle, setLabAngle] = useState(0),
    [labZoom, setLabZoom] = useState(1);
  const [inspected, setInspected] = useState(906);
  const tutorialStep = useRef(0);
  const [mapOpen, setMapOpen] = useState(false);
  const audioTick = useRef(-1);
  const remote = useRef(false),
    lastSent = useRef(0);
  const profileRef = useRef<Profile>(newProfile());
  const [mode, setMode] = useState<Mode>("expedition");
  const [screen, setScreenState] = useState<Screen>("title"),
    [profile, setProfileState] = useState(profileRef.current),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [paused, setPaused] = useState(false),
    [frame, setFrame] = useState(0),
    [contract, setContract] = useState<"research" | "defense">("research"),
    [region, setRegion] = useState(0),
    [labCount, setLabCount] = useState(0);
  const navigate = (s: Screen) => {
    const restoreTrack = screenRef.current === "lab" && track;
    if (restoreTrack) setTrack(false);
    if (s === "title" || restoreTrack) {
      void renderer.current
        ?.load(s === "title" ? "forest" : files[region])
        .catch((e) => setError(String(e)));
    }
    screenRef.current = s;
    setScreenState(s);
    pausedRef.current = false;
    setPaused(false);
    keys.current.clear();
    once.current.clear();
    mouseDown.current = false;
  };
  const updateProfile = (p: Profile) => {
    profileRef.current = p;
    setProfileState(p);
    void saveProfile(p).catch((e) => setError("Falha ao salvar: " + String(e)));
  };
  const pause = (v: boolean) => {
    pausedRef.current = v;
    setPaused(v);
    keys.current.clear();
    once.current.clear();
    mouseDown.current = false;
  };
  const start = async () => {
    unlockAudio();
    audioTick.current = -1;
    remote.current = false;
    const w = worlds[region];
    setReady(false);
    try {
      await renderer.current!.load(files[region]);
      const team = profileRef.current.team.map((id) =>
        profileRef.current.trained.includes(id) ? evolution[id] || id : id,
      );
      run.current =
        mode === "expedition"
          ? createRun(w, team, contract)
          : createMode(w, team, mode);
      tutorialStep.current = 0;
      aim.current = { ...w.objective };
      navigate("game");
    } catch (e) {
      setError("Falha ao carregar região: " + String(e));
    } finally {
      setReady(true);
    }
  };
  const online = useOnline(
    (r) => {
      remote.current = true;
      run.current = r;
      if (screenRef.current !== "game") navigate("game");
    },
    (result) => {
      if (run.current) {
        run.current.result = result;
        run.current.phase = "result";
      }
      navigate("result");
      remote.current = false;
    },
  );
  useEffect(() => {
    if (screen !== "lab") return;
    const r = createRun(track ? groundingTrack : worlds[region], [906]);
    if (track) r.tick = 150;
    r.actors = r.actors.filter((a) => a.team === "party");
    const base = r.actors[0];
    base.species = labSpecies;
    base.state = labPose === "walk" ? "move" : "idle";
    base.facing = {
      x: Math.sin((labDir * Math.PI) / 4),
      z: Math.cos((labDir * Math.PI) / 4),
    };
    if (labPose === "attack")
      r.events.push({
        tick: 0,
        kind: "cast",
        from: base.id,
        at: { x: base.x, z: base.z },
      });
    for (let i = 0; i < labCount; i++) {
      const angle = i * 2.39996,
        rad = 2 + Math.sqrt(i) * 0.65;
      r.actors.push({
        ...base,
        id: i + 30,
        x: base.x + Math.cos(angle) * rad,
        z: base.z + Math.sin(angle) * rad,
      });
    }
    labRun.current = r;
    return () => {
      labRun.current = null;
    };
  }, [screen, region, labCount, labSpecies, labPose, labDir, track]);
  useEffect(() => {
    if (screen !== "lab") return;
    const view = renderer.current;
    view?.inspectionCamera(labAngle, labZoom);
    return () => view?.inspectionCamera();
  }, [screen, labAngle, labZoom]);
  useEffect(() => {
    const view = renderer.current;
    view?.groundDebug(screen === "lab" && groundDebug);
    return () => view?.groundDebug(false);
  }, [screen, groundDebug]);
  useEffect(() => {
    let stopped = false,
      raf = 0,
      last = performance.now(),
      ui = 0;
    void loadProfile()
      .then((p) => {
        if (!stopped) {
          profileRef.current = p;
          setProfileState(p);
        }
      })
      .catch((e) => {
        if (!stopped)
          setError(
            "Perfil local inválido. Exporte ou restaure um perfil nas configurações. " +
              String(e),
          );
      });
    let view: WorldRenderer;
    try {
      view = new WorldRenderer(canvas.current!);
      renderer.current = view;
    } catch (e) {
      setError("WebGL indisponível: " + String(e));
      return;
    }
    setReady(true);
    void view
      .load()
      .then(() => {
        if (!stopped) setReady(true);
      })
      .catch((e) => {
        if (!stopped) setError("Falha ao carregar cenário: " + String(e));
      });
    if (import.meta.env.DEV)
      window.__expeditionsDebug = {
        state: () => (run.current ? structuredClone(run.current) : null),
        project: (x, z) => view.project(x, z),
        grounding: () => view.grounding(),
      };
    const clock = new FixedClock();
    const tableau = createRun(worlds[0], [906, 909, 912]);
    tableau.actors = tableau.actors.filter((a) => a.team === "party");
    const down = (e: KeyboardEvent) => {
      if (
        [
          "Space",
          "Tab",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code) &&
        screenRef.current === "game"
      )
        e.preventDefault();
      if (e.code === "Tab" && screenRef.current === "game") {
        setMapOpen((v) => !v);
        return;
      }
      if (e.code === "Escape" && screenRef.current === "game") {
        pause(!pausedRef.current);
        return;
      }
      if (screenRef.current !== "game" || pausedRef.current) return;
      keys.current.add(e.code);
      if (!e.repeat) once.current.add(e.code);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const blur = () => {
      keys.current.clear();
      mouseDown.current = false;
      if (screenRef.current === "game") pause(true);
    };
    const resize = () => view.resize();
    const pointer = (e: PointerEvent) => {
      const p = view.aim(e.clientX, e.clientY);
      if (p) aim.current = p;
    };
    const press = (e: PointerEvent) => {
      if (e.button === 0) {
        mouseDown.current = true;
        pointer(e);
      }
    };
    const release = () => {
      mouseDown.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("resize", resize);
    canvas.current!.addEventListener("pointermove", pointer);
    canvas.current!.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    const el = canvas.current!;
    const render = (now: number) => {
      if (stopped) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const r = run.current;
      if (screenRef.current === "game" && r) {
        if (!profileRef.current.tutorial && !remote.current && !r.mode) {
          const p = r.actors.filter((a) => a.team === "party")[r.active];
          if (
            tutorialStep.current === 0 &&
            p &&
            Math.hypot(p.x - r.world.spawn.x, p.z - r.world.spawn.z) > 2
          )
            tutorialStep.current = 1;
          if (
            tutorialStep.current === 1 &&
            r.events.some((e) => e.kind === "cast")
          )
            tutorialStep.current = 2;
          if (r.progress > 0) tutorialStep.current = 3;
          if (r.result?.outcome === "success")
            updateProfile({ ...profileRef.current, tutorial: true });
        }
        const one = once.current;
        const k = keys.current;
        const bind = profileRef.current.settings.bindings;
        if (remote.current) {
          if (now - lastSent.current > 33) {
            const k = keys.current,
              one = once.current;
            const bind = profileRef.current.settings.bindings;
            online.send({
              move: {
                x: Number(k.has(bind.right)) - Number(k.has(bind.left)),
                z: Number(k.has(bind.down)) - Number(k.has(bind.up)),
              },
              aim: aim.current,
              attack: !pausedRef.current && mouseDown.current,
              skill: !pausedRef.current && k.has(bind.skill),
              dodge: one.has(bind.dodge),
              interact: one.has(bind.interact),
              capture: one.has(bind.capture),
            });
            one.clear();
            lastSent.current = now;
          }
        } else
          clock.advance(dt, pausedRef.current || r.choices, () => {
            const c: Command = {
              move: {
                x: Number(k.has(bind.right)) - Number(k.has(bind.left)),
                z: Number(k.has(bind.down)) - Number(k.has(bind.up)),
              },
              aim: aim.current,
              attack:
                mouseDown.current || profileRef.current.settings.autoAttack,
              skill: k.has(bind.skill),
              dodge: one.has(bind.dodge),
              interact: one.has(bind.interact),
              capture: one.has(bind.capture),
              swap: one.has(bind.next)
                ? 1
                : one.has(bind.previous)
                  ? -1
                  : undefined,
            };
            step(r, c);
            one.clear();
          });
        if (r.tick < audioTick.current) audioTick.current = -1;
        for (const e of r.events)
          if (e.tick > audioTick.current)
            sound(e.kind, profileRef.current.settings.volume);
        audioTick.current = r.tick;
        if (r.result && !remote.current) {
          if (r.mode !== "training")
            updateProfile(consolidate(profileRef.current, r.result));
          navigate("result");
        }
      }
      if (screenRef.current === "lab" && labRun.current) {
        const l = labRun.current;
        if (!labFrozen.current) l.tick += Math.max(1, Math.round(dt * 60));
        if (l.world === groundingTrack) {
          const t = ((l.tick / 60) * 2) % 34;
          const x = t < 17 ? -9 + t : 8 - (t - 17);
          for (const a of l.actors) {
            a.x = x;
            a.z = 0;
            a.facing = { x: t < 17 ? 1 : -1, z: 0 };
            a.state = "move";
          }
        }
        if (l.events.length)
          l.events = [{ tick: l.tick, kind: "cast", from: 1 }];
      }
      const title = screenRef.current === "title",
        reduced = profileRef.current.settings.reducedMotion;
      if (title) {
        if (!reduced) tableau.tick += dt * 60;
        const t = tableau.tick / 60;
        tableau.actors.forEach((a, i) => {
          const phase = t * 0.32 + i * 0.9;
          a.x = -3 + i * 0.65 + Math.sin(phase) * 0.35;
          a.z = -12 + i * 1.9 + Math.cos(phase) * 0.8;
          a.facing = { x: Math.cos(phase), z: -Math.sin(phase) * 0.73 };
          a.state = reduced ? "idle" : "move";
        });
      }
      view.update(
        screenRef.current === "game"
          ? run.current
          : screenRef.current === "lab"
            ? labRun.current
            : title
              ? tableau
              : null,
        dt,
        reduced,
        title,
      );
      if (now - ui > 1000 && screenRef.current === "lab")
        setMetrics(
          view.engine.getFps().toFixed(1) +
            " FPS · " +
            view.scene.getActiveMeshes().length +
            " meshes",
        );
      if (now - ui > 100) {
        setFrame((f) => f + 1);
        if (screenRef.current === "lab") {
          const g = view.grounding();
          setMetrics(
            view.engine.getFps().toFixed(1) +
              " FPS · " +
              view.scene.getActiveMeshes().length +
              " meshes · erro " +
              Math.max(0, ...g.map((v) => v.worldError)).toExponential(2) +
              " m · apoio Y " +
              (g[0]?.supportY ?? 0).toFixed(3) +
              " · quadro " +
              (g[0]?.frame ?? 0),
          );
        }
        ui = now;
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => {
      delete window.__expeditionsDebug;
      stopped = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("resize", resize);
      el.removeEventListener("pointermove", pointer);
      el.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      view.dispose();
    };
  }, []);
  const r = run.current,
    party = r?.actors.filter((a) => a.team === "party") || [],
    active = party[r?.active || 0];
  const toggleMember = (id: number) => {
    const team = profile.team.includes(id)
      ? profile.team.filter((x) => x !== id)
      : [...profile.team, id];
    if (!team.length) return;
    updateProfile({ ...profile, team });
  };
  const exportSave = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(profile, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "expeditions-save.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const importSave = async (file?: File) => {
    if (!file) return;
    try {
      updateProfile(validateProfile(JSON.parse(await file.text())));
      setError("");
    } catch (e) {
      setError("Importação inválida: " + String(e));
    }
  };
  return (
    <main
      data-screen={screen}
      data-lab-overlay={labOverlay}
      data-reduced={profile.settings.reducedMotion}
      data-frame={frame}
      style={{ "--ui-scale": profile.settings.uiScale } as React.CSSProperties}
    >
      <canvas
        ref={canvas}
        className="world"
        aria-label="Cenário tridimensional da floresta"
      />
      <div className={"shade " + (screen === "game" ? "playing" : "")} />
      <header className="top">
        <div className="brand">
          <span className="sigil">✦</span>
          <span>
            FIELD ATLAS <small>RESEARCH DIVISION</small>
          </span>
        </div>
        <span className="edition">EXPEDITIONS / 01</span>
      </header>
      {!ready && <div className="loading">{error || "Carregando região…"}</div>}
      {error && ready && (
        <div className="notice" role="alert">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}
      {ready && screen === "online" && (
        <OnlinePanel online={online} back={() => navigate("hub")} />
      )}
      {ready && screen === "title" && (
        <section className="hero">
          <div className="eyebrow">
            <i /> ARQUIVO DE EXPEDIÇÕES
          </div>
          <h1>
            Expeditions<span>.</span>
          </h1>
          <p>Expedições · Pesquisa de campo</p>
          <button className="primary" onClick={() => navigate("hub")}>
            Iniciar expedição <b>→</b>
          </button>
          <nav className="heroNav">
            <button onClick={() => navigate("collection")}>Coleção</button>
            <button onClick={() => navigate("settings")}>Configurações</button>
            <button onClick={() => navigate("help")}>Ajuda e créditos</button>
            <button onClick={() => navigate("online")}>Cooperação</button>
          </nav>
        </section>
      )}
      {ready && screen === "hub" && (
        <section className="panel hub">
          <div className="eyebrow">CENTRO DE PESQUISA / 01</div>
          <h2>Preparar expedição</h2>
          <label>
            Região{" "}
            <select
              value={region}
              onChange={(e) => setRegion(Number(e.target.value))}
            >
              <option value={0}>Floresta de Âmbar</option>
              <option value={1}>Floresta · trilha norte</option>
              <option value={2}>Floresta · trilha sul</option>
              <option value={3}>Costa de Safira</option>
            </select>
          </label>
          <label>
            Modo{" "}
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
            >
              <option value="expedition">Expedição</option>
              <option value="training">Treino</option>
              <option value="survivors">Defesa · 3 minutos</option>
              <option value="endless">Sem fim</option>
              <option value="bossrush">Sequência de guardiões</option>
            </select>
          </label>
          <label>
            Contrato{" "}
            <select
              value={contract}
              onChange={(e) => setContract(e.target.value as typeof contract)}
            >
              <option value="research">Pesquisa · investigar ruína</option>
              <option value="defense">Combate · derrotar 5 selvagens</option>
            </select>
          </label>
          <div className="label">Equipe · {profile.team.length}/3</div>
          <div className="members">
            {profile.collection
              .filter((id) => playable.includes(id))
              .map((id) => (
                <button
                  key={id}
                  className={profile.team.includes(id) ? "selected" : ""}
                  onFocus={() => setInspected(id)}
                  onMouseEnter={() => setInspected(id)}
                  onClick={() => {
                    setInspected(id);
                    toggleMember(id);
                  }}
                >
                  <Portrait id={id} />
                  {labels[id]}
                  <small>
                    {profile.team.includes(id) ? "Na equipe" : "Adicionar"}
                  </small>
                </button>
              ))}
          </div>
          <div className="speciesInfo">
            <Portrait id={inspected} animated />
            <div>
              <strong>
                #{String(inspected).padStart(3, "0")} · {labels[inspected]}
              </strong>
              <span>
                {species(inspected)?.types.join(" / ")} ·{" "}
                {technique(inspected).name}
              </span>
              <small>
                Ataque {species(inspected)?.stats.attack} · Velocidade{" "}
                {species(inspected)?.stats.speed}
                {evolution[inspected]
                  ? " · Evolui para " + labels[evolution[inspected]]
                  : ""}
              </small>
            </div>
          </div>
          <button className="primary" onClick={start}>
            Entrar na floresta <b>→</b>
          </button>
          <nav>
            <button onClick={() => navigate("title")}>Voltar</button>
            <button onClick={() => navigate("collection")}>Coleção</button>
            <button onClick={() => navigate("settings")}>Configurações</button>
            <button onClick={() => navigate("lab")}>Laboratório</button>
            <button onClick={() => navigate("online")}>Cooperação</button>
          </nav>
        </section>
      )}
      {screen === "game" && r && (
        <>
          <div className="hud teamhud">
            {party.map((a, i) => (
              <div
                key={a.id}
                className={"memberhud " + (i === r.active ? "active" : "")}
              >
                <Portrait id={a.species} />
                <div>
                  <strong>{labels[a.species]}</strong>
                  <div className="bar">
                    <i style={{ width: (a.hp / a.maxHp) * 100 + "%" }} />
                  </div>
                  <small>
                    {Math.ceil(a.hp)} / {a.maxHp}
                  </small>
                </div>
              </div>
            ))}
            <div className="xp">
              NÍVEL {r.level} · XP {r.xp}
            </div>
          </div>
          {!profile.tutorial &&
            !remote.current &&
            !r.mode &&
            !paused &&
            !r.choices && (
              <div className="tutorialHint">
                <span>
                  {
                    [
                      "Mova-se com " +
                        keyLabel(profile.settings.bindings.up) +
                        " / " +
                        keyLabel(profile.settings.bindings.left) +
                        " / " +
                        keyLabel(profile.settings.bindings.down) +
                        " / " +
                        keyLabel(profile.settings.bindings.right),
                      "Clique no terreno para atacar ou use " +
                        keyLabel(profile.settings.bindings.skill),
                      "Enfraqueça um selvagem e use " +
                        keyLabel(profile.settings.bindings.capture) +
                        " para capturar. Investigue a ruína.",
                      "Retorne ao círculo e use " +
                        keyLabel(profile.settings.bindings.interact) +
                        " para extrair.",
                    ][tutorialStep.current]
                  }
                </span>
                <button
                  onClick={() => updateProfile({ ...profile, tutorial: true })}
                >
                  Dispensar
                </button>
              </div>
            )}
          <aside className="hud objective">
            <div className="eyebrow">CONTRATO</div>
            <strong>
              {r.contract === "research"
                ? "Pesquisa na floresta"
                : "Controle de selvagens"}
            </strong>
            <p>
              {r.contract === "research"
                ? r.progress
                  ? "Ruína investigada"
                  : "Investigue a ruína · " +
                    keyLabel(profile.settings.bindings.interact)
                : "Derrotados " + r.defeated + "/5"}
            </p>
            <small>
              {r.progress
                ? "Retorne ao círculo de extração"
                : "Siga a trilha até a ruína"}
            </small>
            <FieldMap run={r} />
            <div className="compass">
              <span
                style={{
                  display: "inline-block",
                  transform:
                    "rotate(" +
                    (Math.atan2(
                      r.world.objective.x - (active?.x || 0),
                      -(r.world.objective.z - (active?.z || 0)),
                    ) *
                      180) /
                      Math.PI +
                    "deg)",
                }}
              >
                ▲
              </span>{" "}
              {Math.round(
                Math.hypot(
                  (active?.x || 0) - r.world.objective.x,
                  (active?.z || 0) - r.world.objective.z,
                ),
              )}{" "}
              m
            </div>
          </aside>
          <div className="eventfeed" aria-live="polite">
            {r.events
              .filter(
                (e) =>
                  [
                    "capture",
                    "escape",
                    "objective",
                    "evolve",
                    "status",
                  ].includes(e.kind) && r.tick - e.tick < 180,
              )
              .slice(-1)
              .map(
                (e) =>
                  (
                    ({
                      capture: "Captura pendente",
                      escape: "O selvagem escapou",
                      objective: "Objetivo concluído",
                      evolve: "Evolução temporária",
                      status: "Estado aplicado",
                    }) as Record<string, string>
                  )[e.kind],
              )}
          </div>
          <div className="hud bottomhud">
            <div className="tech">
              <small>
                {keyLabel(profile.settings.bindings.skill)} · TÉCNICA
              </small>
              <strong>
                {technique(active?.species || 906).name || "Técnica"}
              </strong>
              <span>
                {active?.skillCd ? active.skillCd.toFixed(1) + " s" : "Pronta"}
              </span>
            </div>
            <div className="quickkeys" aria-label="Ações rápidas">
              <span>
                <kbd>{keyLabel(profile.settings.bindings.dodge)}</kbd> Esquiva
              </span>
              <span>
                <kbd>{keyLabel(profile.settings.bindings.interact)}</kbd>{" "}
                Interagir
              </span>
              <span>
                <kbd>{keyLabel(profile.settings.bindings.capture)}</kbd>{" "}
                Capturar
              </span>
              <span>
                <kbd>Tab</kbd> Mapa
              </span>
            </div>
          </div>
          {mapOpen && (
            <div className="modal" onClick={() => setMapOpen(false)}>
              <div className="dialog">
                <h2>Mapa de campo</h2>
                <FieldMap run={r} large />
                <button onClick={() => setMapOpen(false)}>Fechar · Tab</button>
              </div>
            </div>
          )}
          {r.phase === "extracting" && (
            <div className="extract">Extraindo · {r.extract.toFixed(1)} s</div>
          )}
          {(paused || r.choices) && (
            <div className="modal">
              <div className="dialog">
                <div className="eyebrow">
                  {r.choices ? "PROGRESSÃO" : "SIMULAÇÃO PAUSADA"}
                </div>
                <h2>{r.choices ? "Escolha uma melhoria" : "Pausa"}</h2>
                {r.choices ? (
                  <div className="stack">
                    {r.offers?.map((s, i) => (
                      <button
                        key={s}
                        onClick={() =>
                          step(r, {
                            move: { x: 0, z: 0 },
                            aim: aim.current,
                            upgrade: i,
                          })
                        }
                      >
                        {upgradeLabels[s]}
                      </button>
                    ))}
                    <button disabled={!r.rerolls} onClick={() => reroll(r)}>
                      Sortear novamente · {r.rerolls || 0}
                    </button>
                  </div>
                ) : (
                  <div className="stack">
                    <button onClick={() => pause(false)}>Retomar</button>
                    <button
                      onClick={() => {
                        if (remote.current) {
                          online.close();
                          remote.current = false;
                          run.current = null;
                          navigate("online");
                          return;
                        }
                        finish(r, "abandon");
                        updateProfile(
                          consolidate(profileRef.current, r.result!),
                        );
                        navigate("result");
                      }}
                    >
                      {remote.current
                        ? "Desconectar da sessão"
                        : "Abandonar e ver resultado"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
      {screen === "result" && r?.result && (
        <section className="panel">
          <div className="eyebrow">RELATÓRIO DE CAMPO</div>
          <h2>
            {r.result.outcome === "success"
              ? "Extração concluída"
              : r.result.outcome === "defeat"
                ? "Equipe derrotada"
                : "Expedição encerrada"}
          </h2>
          <p>
            Tempo {Math.round(r.result.ticks / 60)} s · Dano {r.result.damage} ·
            Derrotados {r.result.defeated}
          </p>
          <p>
            Créditos +{r.result.credits} · Pesquisa +{r.result.research}
          </p>
          <p>
            Capturas consolidadas:{" "}
            {r.result.captured.map((id) => labels[id]).join(", ") || "Nenhuma"}
          </p>
          <button className="primary" onClick={() => navigate("hub")}>
            Voltar à base →
          </button>
        </section>
      )}
      {screen === "lab" && (
        <button className="labToggle" onClick={() => setLabOverlay((v) => !v)}>
          {labOverlay ? "Ocultar painel" : "Mostrar painel"}
        </button>
      )}
      {["collection", "settings", "help", "lab"].includes(screen) &&
        (screen !== "lab" || labOverlay) && (
          <section className="panel">
            <div className="eyebrow">CENTRO DE PESQUISA</div>
            {screen === "collection" && (
              <>
                <h2>Coleção</h2>
                <div className="stack">
                  {profile.collection.map((id) => (
                    <div className="row" key={id}>
                      <Portrait id={id} />
                      <strong>{labels[id] || id}</strong>
                      {evolution[id] && [906, 909, 912].includes(id) && (
                        <button
                          disabled={
                            profile.credits < 10 || profile.trained.includes(id)
                          }
                          onClick={() =>
                            updateProfile({
                              ...profile,
                              credits: profile.credits - 10,
                              trained: [...profile.trained, id],
                            })
                          }
                        >
                          {profile.trained.includes(id)
                            ? "Treinado"
                            : "Treinar · 10 créditos"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p>
                  Créditos {profile.credits} · Pesquisa {profile.research}
                </p>
                <h3>Histórico</h3>
                {profile.history.slice(0, 8).map((h) => (
                  <p key={h.id}>
                    {h.contract} · {h.outcome} · {Math.round(h.ticks / 60)} s
                  </p>
                ))}
              </>
            )}
            {screen === "settings" && (
              <>
                <h2>Configurações</h2>
                <label>
                  <input
                    type="checkbox"
                    checked={profile.settings.autoAttack}
                    onChange={(e) =>
                      updateProfile({
                        ...profile,
                        settings: {
                          ...profile.settings,
                          autoAttack: e.target.checked,
                        },
                      })
                    }
                  />{" "}
                  Ataque automático
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={profile.settings.reducedMotion}
                    onChange={(e) =>
                      updateProfile({
                        ...profile,
                        settings: {
                          ...profile.settings,
                          reducedMotion: e.target.checked,
                        },
                      })
                    }
                  />{" "}
                  Reduzir movimento
                </label>
                <label>
                  Volume{" "}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step=".1"
                    value={profile.settings.volume}
                    onChange={(e) =>
                      updateProfile({
                        ...profile,
                        settings: {
                          ...profile.settings,
                          volume: Number(e.target.value),
                        },
                      })
                    }
                  />
                </label>
                <h3>Teclas</h3>
                {Object.entries(profile.settings.bindings).map(
                  ([action, key]) => (
                    <label key={action}>
                      {action} ·{" "}
                      <button
                        onKeyDown={(e) => {
                          e.preventDefault();
                          if (
                            !/^(Key[A-Z]|Digit[0-9]|Space|Arrow(Up|Down|Left|Right))$/.test(
                              e.code,
                            )
                          ) {
                            setError("Tecla não disponível");
                            return;
                          }
                          const bindings = { ...profile.settings.bindings };
                          if (
                            Object.values(bindings).includes(e.code) &&
                            key !== e.code
                          ) {
                            setError("Tecla já utilizada");
                            return;
                          }
                          Object.assign(bindings, { [action]: e.code });
                          updateProfile({
                            ...profile,
                            settings: { ...profile.settings, bindings },
                          });
                        }}
                      >
                        {key}
                      </button>{" "}
                      pressione uma tecla
                    </label>
                  ),
                )}
                <label>
                  Escala da interface{" "}
                  <input
                    type="range"
                    min=".8"
                    max="1.3"
                    step=".1"
                    value={profile.settings.uiScale}
                    onChange={(e) =>
                      updateProfile({
                        ...profile,
                        settings: {
                          ...profile.settings,
                          uiScale: Number(e.target.value),
                        },
                      })
                    }
                  />
                </label>
                <div className="stack">
                  <button
                    onClick={() =>
                      updateProfile({ ...profile, settings: { ...defaults } })
                    }
                  >
                    Restaurar opções
                  </button>
                  <button onClick={exportSave}>Exportar save</button>
                  <label>
                    Importar save{" "}
                    <input
                      type="file"
                      accept="application/json"
                      onChange={(e) => void importSave(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </>
            )}
            {screen === "help" && (
              <>
                <h2>Manual de campo</h2>
                <p>
                  WASD move. Clique ataca. 1 usa técnica. Espaço esquiva. F
                  investiga ou inicia extração. R tenta capturar um selvagem
                  enfraquecido próximo. Q/E troca membro.
                </p>
                <p>
                  Protótipo experimental não oficial, para estudo não comercial.
                  Dados de referência da PokéAPI.
                </p>
                <h3>Créditos dos sprites</h3>
                {Object.entries(credits).map(([id, c]) => (
                  <p key={id}>
                    {labels[Number(id)]} · {c.authors.join(", ")} ·{" "}
                    <a href={c.source}>Fonte</a>
                  </p>
                ))}
                <p>
                  Contribuições sob{" "}
                  <a href="https://creativecommons.org/licenses/by-nc/4.0/">
                    CC BY-NC 4.0
                  </a>
                  . Direitos subjacentes de Pokémon reservados.
                </p>
              </>
            )}
            {screen === "lab" && (
              <>
                <h2>Laboratório</h2>
                <label>
                  Espécie{" "}
                  <select
                    value={labSpecies}
                    onChange={(e) => setLabSpecies(Number(e.target.value))}
                  >
                    {[906, 909, 912, 900, 902, 930].map((id) => (
                      <option key={id} value={id}>
                        {labels[id]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Pose{" "}
                  <select
                    value={labPose}
                    onChange={(e) => setLabPose(e.target.value)}
                  >
                    <option value="idle">Repouso</option>
                    <option value="walk">Movimento</option>
                    <option value="attack">Ataque</option>
                  </select>
                </label>
                <label>
                  Direção{" "}
                  <input
                    type="range"
                    min="0"
                    max="7"
                    value={labDir}
                    onChange={(e) => setLabDir(Number(e.target.value))}
                  />
                  {labDir}
                </label>
                <label>
                  Câmera{" "}
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={labAngle}
                    onChange={(e) => setLabAngle(Number(e.target.value))}
                  />
                  {labAngle}°
                </label>
                <label>
                  Zoom{" "}
                  <input
                    type="range"
                    min="0.75"
                    max="1.75"
                    step="0.25"
                    value={labZoom}
                    onChange={(e) => setLabZoom(Number(e.target.value))}
                  />
                  {labZoom}×
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={track}
                    onChange={async (e) => {
                      const next = e.target.checked;
                      setTrack(next);
                      try {
                        await renderer.current!.load(
                          next ? "grounding-track" : files[region],
                        );
                      } catch (err) {
                        setTrack(!next);
                        setError(String(err));
                      }
                    }}
                  />{" "}
                  Pista de apoio · rampa e degraus
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={groundDebug}
                    onChange={(e) => setGroundDebug(e.target.checked)}
                  />{" "}
                  Mostrar apoio e colisão
                </label>
                <div className="row">
                  <button
                    onClick={() => {
                      labFrozen.current = !labFrozen.current;
                      setFrozen(labFrozen.current);
                    }}
                  >
                    {frozen ? "Reproduzir" : "Congelar"}
                  </button>
                  <button
                    disabled={!frozen}
                    onClick={() => {
                      if (labRun.current) labRun.current.tick++;
                    }}
                  >
                    Avançar quadro
                  </button>
                </div>
                <label>
                  Instâncias{" "}
                  <input
                    type="range"
                    min="0"
                    max="400"
                    step="50"
                    value={labCount}
                    onChange={(e) => setLabCount(Number(e.target.value))}
                  />
                  {labCount}
                </label>
                <p>{metrics}</p>
              </>
            )}
            <nav>
              <button onClick={() => navigate("hub")}>← Voltar à base</button>
            </nav>
          </section>
        )}
      <footer className="foot">
        ● {screen === "game" ? "EXPEDIÇÃO ATIVA" : "FLORESTA DE ÂMBAR"}{" "}
        <span>PROTÓTIPO LOCAL · v0.1</span>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

declare global {
  interface Window {
    __expeditionsDebug?: {
      state: () => Run | null;
      project: (x: number, z: number) => { x: number; y: number };
      grounding: () => {
        id: number;
        dir: number;
        frame: number;
        worldError: number;
        pixelError: number;
      }[];
    };
  }
}
