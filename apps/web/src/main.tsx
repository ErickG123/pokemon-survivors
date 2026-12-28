import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { WorldRenderer } from "../../../packages/renderer/src/index";
import {
  createExpedition,
  createRun,
  step,
  FixedClock,
  formsOf,
  growthOf,
  nextWaypoint,
  finish,
  beltOf,
  takeHome,
  type Mode,
  reroll,
  type Run,
  type Command,
  type World,
  type Point,
} from "../../../packages/game-core/src/index";
import {
  newProfile,
  consolidate,
  completeLesson,
  depart,
  startForm,
  applyAction,
  equippedMove,
  gainsOf,
  validateProfile,
  type Gains,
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
import memorialData from "./memorial.json";
import veilData from "./veil.json";
import echoData from "./echo.json";
import tideData from "./tide.json";
import emberData from "./ember.json";
import windData from "./wind.json";
import horizonData from "./horizon.json";
import "./style.css";
import { useOnline } from "./online";
import { OnlinePanel } from "./OnlinePanel";
import { ventureOf } from "../../../packages/game-core/src/index";
import { refusal } from "./components/Preparation";
import { Dex } from "./components/Dex";
import { CombatOverlay } from "./combat-overlay";
import { placeOf, places } from "./ui-text";
import { onboarding } from "./onboarding";
import { MapDialog, PauseDialog, ResultScreen, ServiceDialog, UpgradeDialog } from "./components/GameDialogs";
import { SettingsPanel } from "./components/SettingsPanel";
import { CollectionPanel } from "./components/CollectionPanel";
import { readPad } from "./gamepad";
import { ambience, unlockAudio, sound } from "./audio";
import { groundingTrack } from "../../../packages/game-core/src/grounding-track";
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
  memorialData,
  veilData,
  echoData,
  tideData,
  emberData,
  windData,
  horizonData,
] as unknown as World[];
const files = places.map((p) => p.file);

type Screen =
  | "online"
  | "title"
  | "hub"
  | "collection"
  | "dex"
  | "settings"
  | "help"
  | "game"
  | "result"
  | "lab";
/** Quem pode aparecer nesta saída, com as formas que a equipe alcança: carregados antes de a cena abrir. */
const castOf = (r: Run) => {
  const line = (id: number): number[] => [id, ...formsOf(id).flatMap(line)];
  const stages = ventureOf(r)?.stages || [];
  return [...new Set([...r.actors.flatMap((a) => (a.team === "party" ? line(a.species) : [a.species])), ...(r.cast || []), ...stages.flatMap((s) => [...(s.packs || []).map((p) => p.species), ...(s.boss ? [s.boss.species] : []), ...(s.kind === "sequence" ? [607] : [])])])];
};
/** Item do espaço cuja tecla acabou de ser pressionada. */
const itemPressed = (r: Run, pressed: Set<string>, bind: Profile["settings"]["bindings"]) => {
  const slot = [bind.item1, bind.item2, bind.item3, bind.item4].findIndex((k) => pressed.has(k)),
    me = r.actors.filter((a) => a.team === "party")[r.active];
  return slot >= 0 && me ? beltOf(r, me)[slot]?.item : undefined;
};
const TABLEAU = [906, 909, 912];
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
  const lessonsSeen = useRef(new Set<string>());
  const [mapOpen, setMapState] = useState(false);
  const mapRef = useRef(false);
  /** Serviço da base aberto ao interagir com o prédio. */
  const [service, setServiceState] = useState("");
  const serviceRef = useRef("");
  const setService = (v: string) => {
    serviceRef.current = v;
    setServiceState(v);
    keys.current.clear();
    once.current.clear();
    mouseDown.current = false;
  };
  const overlay = useRef<HTMLDivElement>(null);
  /** Origem dos ganhos já conhecidos, para o relatório marcar o que é novo. */
  const knownBefore = useRef<number[]>([]);
  const setMapOpen = (v: boolean) => {
    mapRef.current = v;
    setMapState(v);
    keys.current.clear();
    once.current.clear();
    mouseDown.current = false;
  };
  const gains = useRef<Gains | undefined>(undefined);
  const audioTick = useRef(-1);
  const starting = useRef(false);
  /** Sessão remota cujo cenário já foi pedido. */
  const remoteScene = useRef("");
  const offerPick = useRef<{ offer: number; upgrade: number } | null>(null);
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
    [eventId, setEventId] = useState<string | undefined>(undefined),
    [assist, setAssist] = useState(false),
    [labCount, setLabCount] = useState(0);
  const evolvePick = useRef<{ actor: number; to: number } | null>(null);
  const navigate = (s: Screen) => {
    const restoreTrack = screenRef.current === "lab" && track;
    if (restoreTrack) setTrack(false);
    if (s === "title" || restoreTrack) {
      void renderer.current
        ?.load(
          s === "title" ? files[0] : files[region],
          s === "title" ? worlds[0] : worlds[region],
          TABLEAU,
        )
        .catch((e) => setError(String(e)));
    }
    screenRef.current = s;
    setScreenState(s);
    pausedRef.current = false;
    setPaused(false);
    setMapOpen(false);
    setService("");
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
  const chooseUpgrade = (i: number) => {
    const r = run.current;
    if (r?.choices && r.offers?.[i]) step(r, { move: { x: 0, z: 0 }, aim: aim.current, upgrade: i });
    setFrame((f) => f + 1);
  };
  const start = async (target?: number) => {
    // Dois cliques não podem gastar a mochila duas vezes.
    if (starting.current) return;
    starting.current = true;
    unlockAudio();
    audioTick.current = -1;
    remote.current = false;
    // Zarpar do cais é uma saída livre: sem missão nem evento escolhidos na preparação.
    const sailing = target !== undefined,
      place = target ?? region,
      w = worlds[place],
      event = sailing ? undefined : eventId;
    setReady(false);
    try {
      const p = profileRef.current;
      const { progress, supplies } = depart(p, sailing ? "expedition" : mode, event);
      const next = createExpedition(w, {
        team: p.team.map((id) => startForm(p, id)),
        mode: sailing ? "expedition" : mode,
        contract: sailing ? "research" : contract,
        missionId: sailing ? undefined : selectedMissionId,
        gear: p.team.map((id) => p.gear[id]),
        assist,
        flags: p.campaignFlags,
        moves: p.team.map((id) => equippedMove(p, id)),
        supplies: [supplies],
        eventId: event,
        salt: crypto.getRandomValues(new Uint32Array(1))[0],
      });
      await renderer.current!.load(files[place], w, castOf(next));
      run.current = next;
      setEventId(undefined);
      // Só depois de a expedição existir: falha de carregamento não custa suprimento.
      updateProfile(progress);
      tutorialStep.current = 0;
      lessonsSeen.current = new Set();
      aim.current = { ...w.objective };
      navigate("game");
    } catch (e) {
      setError("Falha ao iniciar: " + String((e as Error).message || e));
    } finally {
      starting.current = false;
      setReady(true);
    }
  };
  /** O cais encerra a visita à base e parte direto para outra região. */
  const sail = (to: number) => {
    const r = run.current;
    if (!r) return;
    const before = profileRef.current;
    finish(r, r.progress >= 1 ? "success" : "abandon");
    updateProfile(consolidate(before, r.result!, takeHome(r)));
    // A visita acabou aqui: sem ela em cena, o carregamento não mostra o relatório no meio da travessia.
    run.current = null;
    navigate("hub");
    setRegion(to);
    setMode("expedition");
    setContract("research");
    setSelectedMissionId(undefined);
    void start(to);
  };
  /** Fecha a expedição local. O treino não altera o perfil. */
  const conclude = (r: Run) => {
    const before = profileRef.current;
    knownBefore.current = before.collection;
    gains.current = undefined;
    if (r.mode !== "training") {
      const after = consolidate(before, r.result!, takeHome(r));
      gains.current = gainsOf(before, after);
      updateProfile(after);
    }
    navigate("result");
  };
  const online = useOnline(
    (r) => {
      run.current = r;
      if (remoteScene.current === r.id) return;
      remoteScene.current = r.id;
      const place = placeOf(r.world),
        index = places.indexOf(place);
      if (worlds[index].worldVersion !== r.world.worldVersion) {
        online.close();
        setError("O servidor usa outra versão deste mapa. Atualize a página para entrar na sessão.");
        return;
      }
      setReady(false);
      audioTick.current = -1;
      renderer.current!
        .load(place.file, r.world, castOf(r))
        .then(() => {
          // A sessão pode ter terminado enquanto o cenário carregava.
          if (remoteScene.current !== r.id) return;
          remote.current = true;
          navigate("game");
        })
        .catch((e) => {
          remoteScene.current = "";
          online.close();
          setError("Falha ao carregar região: " + String(e));
        })
        .finally(() => setReady(true));
    },
    (result, earned, loot) => {
      knownBefore.current = online.account?.progress.collection || [];
      gains.current = earned;
      if (run.current) {
        run.current.result = result;
        run.current.phase = "result";
        run.current.lootSatchel = loot;
      }
      remoteScene.current = "";
      remote.current = false;
      navigate("result");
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
      .load(files[0], worlds[0], TABLEAU)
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
        stats: () => view.stats(),
        waypoint: (to) => {
          const r = run.current,
            lead = r?.actors.filter((a) => a.team === "party")[r.active];
          return r && lead ? nextWaypoint(r.world, lead, to) : to;
        },
        inspect: (at) => {
          view.inspectAt = at;
        },
      };
    const numbers = new CombatOverlay(overlay.current!);
    const clock = new FixedClock();
    const tableau = createRun(worlds[0], TABLEAU);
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
        screenRef.current === "game" &&
        !pausedRef.current &&
        !mapRef.current &&
        !run.current?.choices
      )
        e.preventDefault();
      if (e.code === "Tab" && mapRef.current) e.preventDefault();
      if (screenRef.current !== "game") return;
      const choosing = !!run.current?.choices && !remote.current;
      if (choosing) {
        // A escolha fica por cima de tudo: Esc e Tab não abrem outra janela atrás dela.
        if (/^Digit[1-3]$/.test(e.code) && !e.repeat) chooseUpgrade(Number(e.code.slice(5)) - 1);
        return;
      }
      if (serviceRef.current && e.code !== "Escape") return;
      if (e.code === "Tab" && !pausedRef.current) {
        setMapOpen(!mapRef.current);
        return;
      }
      if (e.code === "Escape") {
        if (serviceRef.current) setService("");
        else if (mapRef.current) setMapOpen(false);
        else pause(!pausedRef.current);
        return;
      }
      if (pausedRef.current || mapRef.current) return;
      // Em cooperação a oferta não para a luta: 2, 3 e 4 escolhem sem tomar a tecla da técnica.
      const live = remote.current ? run.current : null,
        open = live?.actors.filter((a) => a.team === "party")[live.active]?.offers?.[0],
        pick = ["Digit2", "Digit3", "Digit4"].indexOf(e.code);
      if (open && pick >= 0 && open.options[pick] && !e.repeat) {
        offerPick.current = { offer: open.id, upgrade: pick };
        return;
      }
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
      const r = run.current,
        pad = readPad(profileRef.current.settings.bindings);
      ambience(screenRef.current === "game" && r ? r.world.biome : undefined, profileRef.current.settings.ambience);
      if (screenRef.current === "game" && r) {
        if (!profileRef.current.tutorial && !remote.current && !r.mode) {
          const p = r.actors.filter((a) => a.team === "party")[r.active];
          let known = profileRef.current;
          // Qualquer passo cumprido conta, mesmo fora de ordem; a dica mostra o primeiro que falta.
          for (const step of onboarding) if (p && !lessonsSeen.current.has(step.lesson) && step.done(r, p)) {
            lessonsSeen.current.add(step.lesson);
            known = completeLesson(known, step.lesson);
          }
          if (r.progress > 0) for (const id of ["dodge", "attack", "skill", "capture"] as const) lessonsSeen.current.add(id);
          tutorialStep.current = onboarding.findIndex((step) => !lessonsSeen.current.has(step.lesson));
          if (r.result?.outcome === "success") known = { ...known, tutorial: true };
          if (known !== profileRef.current) updateProfile(known);
        }
        const one = once.current;
        const bind = profileRef.current.settings.bindings;
        const busy = pausedRef.current || mapRef.current || !!serviceRef.current || (r.choices && !remote.current);
        if (pad?.pause && !serviceRef.current && !r.choices) pause(!pausedRef.current);
        // O controle vira as mesmas teclas: núcleo e rede não sabem de onde veio o comando.
        const k = pad && !busy ? new Set([...keys.current, ...pad.held]) : keys.current;
        if (pad && !busy) for (const code of pad.pressed) one.add(code);
        const me = r.actors.filter((a) => a.team === "party")[r.active];
        if (pad?.aim && me) aim.current = { x: me.x + pad.aim.x * 6, z: me.z + pad.aim.z * 6 };
        const strike = mouseDown.current || (!!pad?.attack && !busy);
        const settings = profileRef.current.settings;
        if (one.has(bind.evolve) && !evolvePick.current) {
          const a = (remote.current ? [me] : r.actors.filter((x) => x.team === "party")).find((x) => x && growthOf(x).length);
          if (a) evolvePick.current = { actor: a.id, to: growthOf(a)[0] };
        }
        if (remote.current) {
          if (now - lastSent.current > 33) {
            online.send({
              move: {
                x: Number(k.has(bind.right)) - Number(k.has(bind.left)),
                z: Number(k.has(bind.down)) - Number(k.has(bind.up)),
              },
              aim: aim.current,
              attack: !pausedRef.current && (strike || one.has("attack")),
              holdEvolve: !settings.autoEvolve,
              ...(evolvePick.current ? { evolve: evolvePick.current } : {}),
              autoAttack: !pausedRef.current && profileRef.current.settings.autoAttack,
              skill: !pausedRef.current && (k.has(bind.skill) || one.has(bind.skill)),
              dodge: one.has(bind.dodge),
              interact: one.has(bind.interact),
              capture: one.has(bind.capture),
              use: itemPressed(r, one, bind),
              ...offerPick.current,
            });
            offerPick.current = null;
            evolvePick.current = null;
            one.clear();
            lastSent.current = now;
          }
        } else
          clock.advance(dt, pausedRef.current || mapRef.current || !!serviceRef.current || r.choices, () => {
            const c: Command = {
              move: {
                x: Number(k.has(bind.right)) - Number(k.has(bind.left)),
                z: Number(k.has(bind.down)) - Number(k.has(bind.up)),
              },
              aim: aim.current,
              attack: strike || one.has("attack"),
              holdEvolve: !settings.autoEvolve,
              ...(evolvePick.current ? { evolve: evolvePick.current } : {}),
              autoAttack: profileRef.current.settings.autoAttack,
              skill: k.has(bind.skill) || one.has(bind.skill),
              dodge: one.has(bind.dodge),
              interact: one.has(bind.interact),
              capture: one.has(bind.capture),
              use: itemPressed(r, one, bind),
              swap: one.has(bind.next)
                ? 1
                : one.has(bind.previous)
                  ? -1
                  : undefined,
            };
            step(r, c);
            evolvePick.current = null;
            one.clear();
            const visit = r.events.find((e) => e.kind === "service" && e.tick === r.tick);
            if (visit) setService(visit.type || "");
          });
        if (r.tick < audioTick.current) audioTick.current = -1;
        for (const e of r.events)
          if (e.tick > audioTick.current)
            sound(e.kind, profileRef.current.settings.volume);
        audioTick.current = r.tick;
        if (r.result && !remote.current) conclude(r);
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
          // Três rondas curtas e separadas no pátio da ruína, entre pausas.
          const [cx, cz, rad] = [[1.2, -11.6, 0.9], [4.4, -13.2, 0.8], [6.6, -11.4, 0.7]][i];
          a.x = cx + Math.sin(phase) * rad;
          a.z = cz + Math.cos(phase) * rad * 0.6;
          a.facing = { x: Math.cos(phase), z: -Math.sin(phase) * 0.6 };
          a.state = reduced || Math.sin(phase * 0.5 + i) > 0.35 ? "idle" : "move";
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
        { reduced, title, remote: remote.current && screenRef.current === "game" },
      );
      numbers.update(
        screenRef.current === "game" ? run.current : null,
        dt,
        (x, z, lift) => view.project(x, z, lift),
        reduced,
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
  useEffect(() => {
    renderer.current?.setQuality(profile.settings.quality);
  }, [profile.settings.quality, ready]);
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
      data-contrast={profile.settings.highContrast}
      data-frame={frame}
      style={{ "--ui-scale": profile.settings.uiScale } as React.CSSProperties}
    >
      <canvas
        ref={canvas}
        className="world"
        role="img"
        aria-label={screen === "game" && r ? `Cenário: ${placeOf(r.world).name}. O estado da equipe e os avisos estão em texto na tela.` : "Cenário tridimensional ao fundo"}
      />
      <div className={"shade " + screen} />
      <div ref={overlay} className="hitLayer" aria-hidden="true" />
      {screen === "title" && (
        <header className="top">
          <div className="brand">
            <span className="sigil">✦</span>
            <span>
              Field Atlas <small>Divisão de pesquisa</small>
            </span>
          </div>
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
          <h1>
            Expeditions<span>.</span>
          </h1>
          <p>Atravesse matas, vulcões e ruínas com sua equipe. Traga de volta o que descobrir.</p>
          <button className="primary" onClick={() => navigate("hub")}>
            Iniciar expedição <b>→</b>
          </button>
          <nav className="heroNav">
            <button onClick={() => navigate("collection")}>Coleção</button>
            <button onClick={() => navigate("dex")}>Pokédex</button>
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
          onStart={() => void start()}
          assist={assist}
          setAssist={setAssist}
          onNavigate={navigate}
          eventId={eventId}
          setEventId={setEventId}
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
            blocked={paused || mapOpen || !!service || (r.choices && !remote.current)}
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
              if (action === "attack") once.current.add("attack");
              else if (action === "swap") once.current.add(bind.next);
              else once.current.add(bind[action]);
            }}
            onEvolve={(actor, to) => {
              evolvePick.current = { actor, to };
            }}
            onChooseOffer={(offer, upgrade) => {
              offerPick.current = { offer, upgrade };
            }}
          />
          {mapOpen && !r.choices && <MapDialog run={r} onClose={() => setMapOpen(false)} />}
          {service && <ServiceDialog kind={service} profile={profile} updateProfile={updateProfile} onClose={() => setService("")} onSail={sail} ready={r.progress >= 1} />}
          {r.phase === "extracting" && (
            <div className="extract" role="status">
              <strong>Extraindo</strong>
              <div className="bar"><i style={{ width: ((5 - r.extract) / 5) * 100 + "%" }} /></div>
              <span>Fique no círculo · {Math.ceil(r.extract)} s</span>
            </div>
          )}
          {r.choices && !remote.current && (
            <UpgradeDialog
              run={r}
              asks={!profile.settings.autoEvolve}
              onChoose={chooseUpgrade}
              onReroll={() => {
                reroll(r);
                setFrame((f) => f + 1);
              }}
            />
          )}
          {paused && !r.choices && (
            <PauseDialog
              remote={remote.current}
              onResume={() => pause(false)}
              onLeave={() => {
                if (remote.current) {
                  online.close();
                  remote.current = false;
                  remoteScene.current = "";
                  run.current = null;
                  navigate("online");
                  return;
                }
                finish(r, "abandon");
                conclude(r);
              }}
            />
          )}
        </>
      )}
      {screen === "result" && r?.result && (
        <ResultScreen run={r} known={knownBefore.current} gains={gains.current} onBack={() => navigate(r.coop ? "online" : "hub")} />
      )}
      {screen === "lab" && (
        <button className="labToggle" onClick={() => setLabOverlay((v) => !v)}>
          {labOverlay ? "Ocultar painel" : "Mostrar painel"}
        </button>
      )}
      {["collection", "dex", "settings", "help", "lab"].includes(screen) &&
        (screen !== "lab" || labOverlay) && (
          <section className={"panel paper " + (screen === "lab" ? "" : "widePanel")}>
            <div className="eyebrow">Centro de pesquisa</div>
            {screen === "dex" && <Dex p={profile} act={(a) => refusal(profile, a) || updateProfile(applyAction(profile, a))} />}
            {screen === "collection" && <CollectionPanel profile={profile} updateProfile={updateProfile} />}
            {screen === "settings" && (
              <SettingsPanel
                profile={profile}
                updateProfile={updateProfile}
                setError={setError}
                onExport={exportSave}
                onImport={(f) => void importSave(f)}
              />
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
                      next ? groundingTrack : worlds[region],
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
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

declare global {
  interface Window {
    __expeditionsDebug?: {
      state: () => Run | null;
      project: (x: number, z: number) => { x: number; y: number };
      stats: () => Record<string, number>;
      waypoint: (to: { x: number; z: number }) => { x: number; z: number };
      inspect: (at?: { x: number; z: number; zoom: number }) => void;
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
