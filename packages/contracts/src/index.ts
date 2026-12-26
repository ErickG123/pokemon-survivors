import type { RunResult } from "../../game-core/src/index";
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
};
export type Settings = {
  bindings: typeof defaultBindings;
  volume: number;
  reducedMotion: boolean;
  autoAttack: boolean;
  uiScale: number;
};
export type Profile = {
  version: 1;
  credits: number;
  research: number;
  collection: number[];
  team: number[];
  history: RunResult[];
  settings: Settings;
  trained: number[];
  tutorial: boolean;
};
export const defaults: Settings = {
  bindings: { ...defaultBindings },
  volume: 0.5,
  reducedMotion: false,
  autoAttack: false,
  uiScale: 1,
};
export function newProfile(): Profile {
  return {
    version: 1,
    credits: 0,
    research: 0,
    collection: [906, 909, 912],
    team: [906],
    history: [],
    settings: { ...defaults, bindings: { ...defaultBindings } },
    trained: [],
    tutorial: false,
  };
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
    p.trained.some((x) => ![906, 909, 912].includes(x))
  )
    throw new Error("Coleção inválida");
  if (
    !p.team.length ||
    p.team.length > 3 ||
    new Set(p.team).size !== p.team.length ||
    p.team.some(
      (x) =>
        ![906, 909, 912, 900, 902, 930].includes(x) ||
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
    bindings: { ...defaultBindings, ...p.settings.bindings },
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
    typeof settings.reducedMotion !== "boolean"
  )
    throw new Error("Configurações inválidas");
  return { ...newProfile(), ...p, settings } as Profile;
}
export function consolidate(p: Profile, r: RunResult): Profile {
  if (p.history.some((h) => h.id === r.id)) return p;
  return {
    ...p,
    credits: p.credits + r.credits,
    research: p.research + r.research,
    collection: [...new Set([...p.collection, ...r.captured])],
    history: [r, ...p.history],
  };
}
