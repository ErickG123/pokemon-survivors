import { species } from "../../game-content/src/index";
import { newProgress, repairProgress, settle, type Progress, type RunResult } from "./progress";
export * from "./progress";
export const defaultBindings = {
  up: "KeyW",
  down: "KeyS",
  left: "KeyA",
  right: "KeyD",
  skill: "Digit1",
  dodge: "Space",
  interact: "KeyF",
  capture: "KeyR",
  next: "KeyE",
  previous: "KeyQ",
  item1: "KeyZ",
  item2: "KeyX",
  item3: "KeyC",
  item4: "KeyV",
  evolve: "KeyG",
};
export type Settings = {
  bindings: typeof defaultBindings;
  volume: number;
  reducedMotion: boolean;
  autoAttack: boolean;
  uiScale: number;
  quality: "low" | "medium" | "high";
  highContrast: boolean;
  /** Evoluir sozinho quando há um só caminho. */
  autoEvolve: boolean;
  /** Volume da ambientação, separado dos efeitos. */
  ambience: number;
};
export type Profile = Progress & {
  version: 1;
  team: number[];
  history: RunResult[];
  settings: Settings;
  tutorial: boolean;
  lessonsCompleted: string[];
};
export const defaults: Settings = {
  bindings: { ...defaultBindings },
  volume: 0.5,
  reducedMotion: false,
  autoAttack: true,
  uiScale: 1,
  quality: "high",
  highContrast: false,
  autoEvolve: true,
  ambience: 0.3,
};
export function newProfile(): Profile {
  return {
    ...newProgress(),
    version: 1,
    team: [906],
    history: [],
    settings: { ...defaults, bindings: { ...defaultBindings } },
    tutorial: false,
    lessonsCompleted: [],
  };
}
/** Ação nova em save antigo: se a tecla padrão já estiver em uso, recebe a primeira livre em vez de invalidar o perfil. */
function mergeBindings(saved: Partial<typeof defaultBindings> = {}) {
  const used = new Set(Object.values(saved)),
    out = { ...defaultBindings, ...saved };
  for (const k of Object.keys(defaultBindings) as (keyof typeof defaultBindings)[]) {
    if (saved[k]) continue;
    if (used.has(out[k])) out[k] = ["KeyB", "KeyN", "KeyM", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"].find((c) => !used.has(c)) || out[k];
    used.add(out[k]);
  }
  return out;
}
const validNumber = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
export function validateProfile(value: unknown): Profile {
  if (!value || typeof value !== "object") throw new Error("Perfil inválido");
  let p = value as Partial<Profile> & { version: number };
  if ((p as { version: number }).version === 0)
    p = { ...newProfile(), ...p, version: 1 };
  if (
    p.version !== 1 ||
    !Array.isArray(p.collection) ||
    !Array.isArray(p.team) ||
    !Array.isArray(p.history) ||
    !Array.isArray(p.trained) ||
    !p.settings ||
    !validNumber(p.credits) ||
    !validNumber(p.research)
  )
    throw new Error("Versão ou dados inválidos");
  if (
    p.collection.some((x) => !validNumber(x)) ||
    p.trained.some((x) => !species(x))
  )
    throw new Error("Coleção inválida");
  if (
    !p.team.length ||
    p.team.length > 3 ||
    new Set(p.team).size !== p.team.length ||
    p.team.some(
      (x) =>
        !species(x) ||
        !p.collection!.includes(x),
    )
  )
    throw new Error("Equipe inválida");
  if (
    p.history.some(
      (h) =>
        !h ||
        typeof h.id !== "string" ||
        !["success", "defeat", "abandon"].includes(h.outcome) ||
        !validNumber(h.ticks) ||
        !validNumber(h.credits) ||
        !validNumber(h.research) ||
        !Array.isArray(h.captured),
    )
  )
    throw new Error("Histórico inválido");
  const settings = {
    ...defaults,
    ...p.settings,
    bindings: mergeBindings(p.settings.bindings),
  };
  const keys = Object.values(settings.bindings);
  if (
    keys.some(
      (k) =>
        typeof k !== "string" ||
        !/^(Key[A-Z]|Digit[0-9]|Space|Arrow(Up|Down|Left|Right))$/.test(k),
    ) ||
    new Set(keys).size !== keys.length
  )
    throw new Error("Teclas inválidas");
  if (
    !Number.isFinite(settings.volume) ||
    settings.volume < 0 ||
    settings.volume > 1 ||
    !Number.isFinite(settings.uiScale) ||
    settings.uiScale < 0.8 ||
    settings.uiScale > 1.3 ||
    typeof settings.autoAttack !== "boolean" ||
    typeof settings.reducedMotion !== "boolean" ||
    typeof settings.highContrast !== "boolean" ||
    typeof settings.autoEvolve !== "boolean" ||
    !Number.isFinite(settings.ambience) ||
    settings.ambience < 0 ||
    settings.ambience > 1 ||
    !["low", "medium", "high"].includes(settings.quality)
  )
    throw new Error("Configurações inválidas");
  return { ...newProfile(), ...repairProgress(p), settings } as Profile;
}
/** Consolida uma expedição local uma única vez. A missão vem do próprio resultado, nunca da tela. */
export function consolidate(p: Profile, r: RunResult, loot?: Record<string, number>): Profile {
  if (p.history.some((h) => h.id === r.id)) return p;
  return { ...settle(p, r, loot), history: [r, ...p.history] };
}

export function completeLesson(p: Profile, lessonId: string): Profile {
  if (p.lessonsCompleted.includes(lessonId)) return p;
  return {
    ...p,
    lessonsCompleted: [...p.lessonsCompleted, lessonId],
  };
}
