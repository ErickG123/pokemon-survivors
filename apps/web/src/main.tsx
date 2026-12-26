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
  evolution,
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
import baseData from "./base-ambar.json";
import calderaData from "./caldera.json";
import observatoryData from "./observatory.json";
import "./style.css";
import { useOnline } from "./online";
import { OnlinePanel } from "./OnlinePanel";
import { campaignMissions } from "../../../packages/game-content/src/campaign";
import { FieldMap } from "./FieldMap";
import { unlockAudio, sound } from "./audio";
import { groundingTrack } from "../../../packages/game-core/src/grounding-track";
import { Portrait } from "./components/Portrait";
import { HudRoot } from "./components/HudRoot";
import { ExpeditionPreparation } from "./components/ExpeditionPreparation";
import { FieldManual } from "./components/FieldManual";
import { LabPanel } from "./components/LabPanel";
const worlds = [
  worldData,
  forest2,
  forest3,
  coastData,
  baseData,
  calderaData,
  observatoryData,
] as unknown as World[];
const files = [
  "forest",
  "forest-12346",
  "forest-12347",
  "coast",
  "base-ambar",
  "caldera",
  "observatory",
];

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
    [selectedMissionId, setSelectedMissionId] = useState<string | undefined>(
      undefined,
    ),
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
      run.current.missionId = selectedMissionId;
      const inv = profileRef.current.inventory || {};
      if (inv.capture_orb_plus) run.current.balls += inv.capture_orb_plus * 2;
      if (inv.field_kit) {
        for (const a of run.current.actors) {
          if (a.team === "party") {
            a.maxHp += inv.field_kit * 15;
            a.hp += inv.field_kit * 15;
          }
        }
      }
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
              attack: mouseDown.current,
              autoAttack: profileRef.current.settings.autoAttack,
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
          if (r.mode !== "training") {
            const mission = r.missionId
              ? campaignMissions.find((m) => m.id === r.missionId)
              : undefined;
            updateProfile(
              consolidate(profileRef.current, r.result, mission, r.lootSatchel),
            );
          }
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
        if (screenRef.current === "game" && !pausedRef.current) {
          setFrame((f) => f + 1);
        }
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
      {screen !== "game" && screen !== "hub" && (
        <header className="top">
          <div className="brand">
            <span className="sigil">✦</span>
            <span>
              FIELD ATLAS <small>RESEARCH DIVISION</small>
            </span>
          </div>
          <span className="edition">EXPEDITIONS / 01</span>
        </header>
      )}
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
        <ExpeditionPreparation
          profile={profile}
          updateProfile={updateProfile}
          region={region}
          setRegion={setRegion}
          mode={mode}
          setMode={setMode}
          contract={contract}
          setContract={setContract}
          selectedMissionId={selectedMissionId}
          setSelectedMissionId={setSelectedMissionId}
          inspected={inspected}
          setInspected={setInspected}
          toggleMember={toggleMember}
          onStart={start}
          onNavigate={navigate}
        />
      )}
      {screen === "game" && r && (
        <>
          <HudRoot
            run={r}
            party={party}
            active={active}
            profile={profile}
            paused={paused}
            remote={remote.current}
            tutorialStep={tutorialStep.current}
            mapOpen={mapOpen}
            setMapOpen={setMapOpen}
            onPause={pause}
            onDismissTutorial={() =>
              updateProfile({ ...profile, tutorial: true })
            }
            onToggleAutoAttack={() =>
              updateProfile({
                ...profile,
                settings: {
                  ...profile.settings,
                  autoAttack: !profile.settings.autoAttack,
                },
              })
            }
            onTriggerAction={(action) => {
              const bind = profileRef.current.settings.bindings;
              if (action === "swap") once.current.add(bind.next);
              else once.current.add(bind[action]);
            }}
            keyLabel={keyLabel}
          />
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
              <FieldManual profile={profile} updateProfile={updateProfile} />
            )}
            {screen === "lab" && (
              <LabPanel
                labSpecies={labSpecies}
                setLabSpecies={setLabSpecies}
                labPose={labPose}
                setLabPose={setLabPose}
                labDir={labDir}
                setLabDir={setLabDir}
                labAngle={labAngle}
                setLabAngle={setLabAngle}
                labZoom={labZoom}
                setLabZoom={setLabZoom}
                track={track}
                onToggleTrack={async (next) => {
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
                groundDebug={groundDebug}
                setGroundDebug={setGroundDebug}
                frozen={frozen}
                onToggleFreeze={() => {
                  labFrozen.current = !labFrozen.current;
                  setFrozen(labFrozen.current);
                }}
                onStepFrame={() => {
                  if (labRun.current) labRun.current.tick++;
                }}
                labCount={labCount}
                setLabCount={setLabCount}
                metrics={metrics}
              />
            )}
            <nav>
              <button onClick={() => navigate("hub")}>← Voltar à base</button>
            </nav>
          </section>
        )}
      {screen !== "game" && screen !== "hub" && (
        <footer className="foot">
          ● FLORESTA DE ÂMBAR <span>PROTÓTIPO LOCAL · v0.2</span>
        </footer>
      )}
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
