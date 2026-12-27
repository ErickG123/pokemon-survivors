export type RunResult = {
  id: string;
  outcome: "success" | "defeat" | "abandon";
  ticks: number;
  captured: number[];
  credits: number;
  research: number;
  damage: number;
  defeated: number;
  seed: number;
  contract: string;
};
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
  quality: "low" | "medium" | "high";
  highContrast: boolean;
};
export type RosterMemberMeta = {
  permanentXp: number;
  level: number;
  learnedMoves: string[];
  equippedMoves: string[];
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
  campaignFlags: string[];
  completedMissions: string[];
  discoveries: string[];
  lessonsCompleted: string[];
  inventory: Record<string, number>;
  achievements: string[];
  rosterMeta: Record<number, RosterMemberMeta>;
};
export const defaults: Settings = {
  bindings: { ...defaultBindings },
  volume: 0.5,
  reducedMotion: false,
  autoAttack: true,
  uiScale: 1,
  quality: "high",
  highContrast: false,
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
    campaignFlags: [],
    completedMissions: [],
    discoveries: ["base-ambar", "forest-01"],
    lessonsCompleted: [],
    inventory: {},
    achievements: [],
    rosterMeta: {},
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
    typeof settings.reducedMotion !== "boolean" ||
    typeof settings.highContrast !== "boolean" ||
    !["low", "medium", "high"].includes(settings.quality)
  )
    throw new Error("Configurações inválidas");
  return { ...newProfile(), ...p, settings } as Profile;
}
export type MissionReward = {
  id: string;
  grantFlag: string;
  bonusCredits: number;
  bonusResearch: number;
  regionId?: string;
};

export function consolidate(
  p: Profile,
  r: RunResult,
  mission?: MissionReward,
  lootSatchel?: Record<string, number>,
): Profile {
  if (p.history.some((h) => h.id === r.id)) return p;
  const completedBefore = mission ? p.completedMissions.includes(mission.id) : false;
  const grantMission = r.outcome === "success" && mission && !completedBefore;
  const bonusCredits = grantMission ? mission.bonusCredits : 0;
  const bonusResearch = grantMission ? mission.bonusResearch : 0;
  // Tônico de Pesquisa: +20% sobre a pesquisa de uma extração bem-sucedida, como a loja descreve.
  const tonic =
    r.outcome === "success" && (p.inventory?.research_tonic || 0) > 0
      ? Math.round((r.research + bonusResearch) * 0.2)
      : 0;
  const campaignFlags =
    grantMission && !p.campaignFlags.includes(mission.grantFlag)
      ? [...p.campaignFlags, mission.grantFlag]
      : p.campaignFlags;
  const completedMissions = grantMission
    ? [...p.completedMissions, mission.id]
    : p.completedMissions;
  const discoveries =
    mission?.regionId && !p.discoveries.includes(mission.regionId)
      ? [...p.discoveries, mission.regionId]
      : p.discoveries;

  const collection = [...new Set([...p.collection, ...r.captured])];
  const inventory = { ...p.inventory };
  if (r.outcome === "success" && lootSatchel) {
    for (const [itemId, qty] of Object.entries(lootSatchel)) {
      if (qty > 0) inventory[itemId] = Math.min(99, (inventory[itemId] || 0) + qty);
    }
  }

  const achievements = new Set(p.achievements || []);
  if (r.outcome === "success") achievements.add("first_expedition");
  if (r.captured.length > 0) achievements.add("first_capture");
  if (collection.length >= 5) achievements.add("collector_5");
  if (campaignFlags.includes("ch1_cleared")) achievements.add("campaign_ch1");
  if (campaignFlags.includes("ch5_cleared")) achievements.add("campaign_complete");

  return {
    ...p,
    credits: p.credits + r.credits + bonusCredits,
    research: p.research + r.research + bonusResearch + tonic,
    collection,
    history: [r, ...p.history],
    campaignFlags,
    completedMissions,
    discoveries,
    inventory,
    achievements: [...achievements],
  };
}

export function purchaseItem(
  p: Profile,
  itemId: string,
  cost: number,
  maxStack: number,
): Profile {
  const current = p.inventory[itemId] || 0;
  if (cost < 0 || p.credits < cost || current >= maxStack) return p;
  return {
    ...p,
    credits: p.credits - cost,
    inventory: { ...p.inventory, [itemId]: current + 1 },
  };
}

export function sellItem(
  p: Profile,
  itemId: string,
  refundCredits: number,
): Profile {
  if (itemId.startsWith("key_") || itemId.startsWith("quest_")) return p;
  const current = p.inventory[itemId] || 0;
  if (current <= 0 || refundCredits < 0) return p;
  const inventory = { ...p.inventory, [itemId]: current - 1 };
  if (inventory[itemId] === 0) delete inventory[itemId];
  return {
    ...p,
    credits: p.credits + refundCredits,
    inventory,
  };
}

export function completeLesson(p: Profile, lessonId: string): Profile {
  if (p.lessonsCompleted.includes(lessonId)) return p;
  return {
    ...p,
    lessonsCompleted: [...p.lessonsCompleted, lessonId],
  };
}
