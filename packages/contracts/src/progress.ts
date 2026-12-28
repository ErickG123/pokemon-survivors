import { evolution, names, starters } from "../../game-content/src/index";
import { campaignMissions, supply, shopCatalog, type SupplyId } from "../../game-content/src/campaign";
import type { Habitat } from "../../game-content/src/encounters";
import { canLearn, familyOf, learnsetOf, levelForXp, MAX_LEVEL, moves, technique, xpForLevel } from "../../game-content/src/moves";
import { challengeOf, missionProblem, playableWorlds, reportCost } from "../../game-content/src/worlds";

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
  mode?: string;
  /** Missão com que a expedição partiu. Nunca muda durante a saída. */
  missionId?: string;
  /** Espécies que participaram: recebem a experiência. */
  team?: number[];
  /** A equipe partiu com Tônico de Pesquisa. */
  tonic?: boolean;
};
export type RosterMemberMeta = {
  permanentXp: number;
  level: number;
  learnedMoves: string[];
  equippedMoves: string[];
};
export type Supplies = Partial<Record<SupplyId, number>>;
/** Progresso do jogador. O save local e a conta online guardam os mesmos campos e passam pelas mesmas funções. */
export type Progress = {
  credits: number;
  /** Total histórico; nunca diminui. O saldo é `research - researchSpent`. */
  research: number;
  researchSpent: number;
  collection: number[];
  trained: number[];
  campaignFlags: string[];
  completedMissions: string[];
  completedChallenges: string[];
  discoveries: string[];
  inventory: Record<string, number>;
  /** Quanto o jogador quer levar de cada suprimento. */
  loadout: Record<string, number>;
  achievements: string[];
  /** Por linha evolutiva. */
  rosterMeta: Record<number, RosterMemberMeta>;
  /** Biomas com relatório de habitat. */
  reports: string[];
};
export const newProgress = (): Progress => ({
  credits: 0,
  research: 0,
  researchSpent: 0,
  collection: [...starters],
  trained: [],
  campaignFlags: [],
  completedMissions: [],
  completedChallenges: [],
  discoveries: ["base-ambar", "forest-01"],
  inventory: {},
  loadout: {},
  achievements: [],
  rosterMeta: {},
  reports: [],
});

const count = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const amounts = (v: unknown) =>
  Object.fromEntries(Object.entries((v && typeof v === "object" ? v : {}) as object).filter(([, n]) => count(n) && n > 0)) as Record<string, number>;
/** Descarta só o que é ilegível em campos novos ou antigos. Estoque acima do limite é preservado. */
export function repairProgress<T extends Partial<Progress>>(p: T): T & Progress {
  const rosterMeta: Progress["rosterMeta"] = {};
  for (const [id, m] of Object.entries(p.rosterMeta || {})) {
    if (!m || !count(m.permanentXp)) continue;
    const species = familyOf(Number(id)),
      learned = strings(m.learnedMoves).filter((x) => canLearn(species, x));
    rosterMeta[species] = {
      permanentXp: m.permanentXp,
      level: levelForXp(m.permanentXp),
      learnedMoves: learned,
      equippedMoves: strings(m.equippedMoves).filter((x) => canLearn(species, x)).slice(0, 1),
    };
  }
  const base = newProgress(),
    research = count(p.research) ? p.research : 0;
  return {
    ...base,
    ...p,
    research,
    researchSpent: count(p.researchSpent) ? Math.min(p.researchSpent, research) : 0,
    campaignFlags: strings(p.campaignFlags),
    completedMissions: strings(p.completedMissions),
    completedChallenges: strings(p.completedChallenges),
    discoveries: p.discoveries ? strings(p.discoveries) : base.discoveries,
    achievements: strings(p.achievements),
    reports: strings(p.reports),
    inventory: amounts(p.inventory),
    loadout: amounts(p.loadout),
    rosterMeta,
  };
}

export const researchBalance = (p: Progress) => p.research - p.researchSpent;

export function memberMeta(p: Progress, id: number): RosterMemberMeta {
  return p.rosterMeta[familyOf(id)] || { permanentXp: 0, level: 1, learnedMoves: [], equippedMoves: [] };
}
export function knownMoves(p: Progress, id: number): string[] {
  const m = memberMeta(p, id);
  return learnsetOf(id).filter((l) => l.level <= m.level || m.learnedMoves.includes(l.move)).map((l) => l.move);
}
/** Técnica equipada de fato: um golpe que a linha não conhece volta para o inicial. */
export function equippedMove(p: Progress, id: number): string {
  const wish = memberMeta(p, id).equippedMoves[0];
  return wish && knownMoves(p, id).includes(wish) ? wish : technique(id).id;
}
function gainXp(p: Progress, id: number, xp: number): Progress["rosterMeta"] {
  const m = memberMeta(p, id),
    permanentXp = Math.min(m.permanentXp + xp, xpForLevel(MAX_LEVEL)),
    level = levelForXp(permanentXp);
  const learned = learnsetOf(id).filter((l) => l.level <= level).map((l) => l.move);
  return { ...p.rosterMeta, [familyOf(id)]: { ...m, permanentXp, level, learnedMoves: [...new Set([...m.learnedMoves, ...learned])] } };
}

/** Quanto sairia agora: o desejo, limitado pelo estoque e pela mochila. */
export const carried = (p: Progress, id: SupplyId) =>
  Math.min(p.loadout[id] || 0, p.inventory[id] || 0, supply(id)?.carryMax || 0);
/** Partida: tira do estoque o que vai na mochila, uma única vez. Treino não leva nem gasta nada. */
export function depart<T extends Progress>(p: T, mode = "expedition"): { progress: T; supplies: Supplies } {
  const supplies: Supplies = {},
    inventory = { ...p.inventory };
  if (mode !== "training")
    for (const { id } of shopCatalog) {
      const n = carried(p, id);
      if (!n) continue;
      supplies[id] = n;
      inventory[id] -= n;
      if (!inventory[id]) delete inventory[id];
    }
  return { progress: { ...p, inventory }, supplies };
}
/** Devolve suprimentos de uma partida que não aconteceu. */
export function refund<T extends Progress>(p: T, supplies: Supplies): T {
  const inventory = { ...p.inventory };
  for (const [id, n] of Object.entries(supplies)) inventory[id] = (inventory[id] || 0) + (n || 0);
  return { ...p, inventory };
}

/** Aplica o resultado. Quem chama garante que cada expedição passa por aqui uma vez. */
export function settle<T extends Progress>(p: T, r: RunResult, loot: Record<string, number> = {}): T {
  if (r.mode === "training") return p;
  const won = r.outcome === "success";
  const fits = won && r.missionId && !missionProblem(r.missionId, r, p.campaignFlags),
    mission = fits && !p.completedMissions.includes(r.missionId!) ? campaignMissions.find((m) => m.id === r.missionId) : undefined;
  const challenge = won ? challengeOf(r, p.campaignFlags) : undefined,
    first = challenge && !p.completedChallenges.includes(challenge.id) ? challenge : undefined;
  const research = r.research + (mission?.bonusResearch || 0);
  const flags = mission ? [...new Set([...p.campaignFlags, mission.grantFlag])] : p.campaignFlags;
  const collection = [...new Set([...p.collection, ...r.captured])];
  const inventory = { ...p.inventory };
  if (won)
    for (const [id, n] of Object.entries(loot)) {
      const have = inventory[id] || 0;
      // Estoque antigo acima do limite não encolhe; só deixa de crescer.
      if (count(n) && n > 0) inventory[id] = Math.max(have, Math.min(supply(id)?.stockMax ?? 99, have + n));
    }
  const achievements = new Set(p.achievements);
  if (won) achievements.add("first_expedition");
  if (r.captured.length) achievements.add("first_capture");
  if (collection.length >= 5) achievements.add("collector_5");
  if (flags.includes("ch1_cleared")) achievements.add("campaign_ch1");
  if (flags.includes("ch5_cleared")) achievements.add("campaign_complete");
  let rosterMeta = p.rosterMeta;
  for (const id of new Set((r.team || []).map(familyOf))) rosterMeta = gainXp({ ...p, rosterMeta }, id, r.research);
  return {
    ...p,
    credits: p.credits + r.credits + (mission?.bonusCredits || 0) + (first?.bonusCredits || 0),
    research: p.research + research + (won && r.tonic ? Math.round(research * 0.2) : 0),
    collection,
    campaignFlags: flags,
    completedMissions: mission ? [...p.completedMissions, mission.id] : p.completedMissions,
    completedChallenges: first ? [...p.completedChallenges, first.id] : p.completedChallenges,
    discoveries: mission ? [...new Set([...p.discoveries, mission.regionId])] : p.discoveries,
    inventory,
    achievements: [...achievements],
    rosterMeta,
  };
}

/** O que uma expedição rendeu, lido da diferença entre os dois estados. */
export function gainsOf(before: Progress, after: Progress) {
  const learned = Object.keys(after.rosterMeta).flatMap((id) => {
    const had = knownMoves(before, Number(id));
    return knownMoves(after, Number(id)).filter((m) => !had.includes(m)).map((move) => ({ species: Number(id), move }));
  });
  const levels = Object.keys(after.rosterMeta)
    .map((id) => ({ species: Number(id), xp: memberMeta(after, Number(id)).permanentXp - memberMeta(before, Number(id)).permanentXp, from: memberMeta(before, Number(id)).level, to: memberMeta(after, Number(id)).level }))
    .filter((v) => v.xp > 0);
  return {
    levels,
    credits: after.credits - before.credits,
    research: after.research - before.research,
    mission: after.completedMissions.find((m) => !before.completedMissions.includes(m)),
    challenge: after.completedChallenges.find((m) => !before.completedChallenges.includes(m)),
    learned,
  };
}
export type Gains = ReturnType<typeof gainsOf>;

export const STUDY = { cost: 30, xp: 40 };
export const TRAIN_COST = 10;
export type Action =
  | { type: "buy"; item: string; quantity?: number }
  | { type: "sell"; item: string; quantity?: number }
  | { type: "carry"; item: string; quantity: number }
  | { type: "train"; species: number }
  | { type: "equip"; species: number; move: string }
  | { type: "study"; species: number }
  | { type: "report"; biome: string };
/** Recusa com motivo legível; a tela e a API mostram a mesma frase. */
export class Rejected extends Error {}
const refuse = (why: string): never => {
  throw new Rejected(why);
};
export const refundOf = (cost: number) => Math.floor(cost * 0.5);

/** Única porta para compras, mochila, treino, golpes e laboratório. */
export function applyAction<T extends Progress>(p: T, a: Action): T {
  const spend = (cost: number) => (researchBalance(p) < cost ? refuse("Pesquisa insuficiente") : p.researchSpent + cost);
  switch (a.type) {
    case "buy":
    case "sell":
    case "carry": {
      const item = supply(a.item) ?? refuse("Item desconhecido"),
        n = a.quantity ?? 1,
        have = p.inventory[item.id] || 0;
      if (!count(n) || (a.type !== "carry" && n === 0)) refuse("Quantidade inválida");
      if (a.type === "carry") {
        if (n > item.carryMax) refuse(`Só cabem ${item.carryMax} por saída`);
        if (n > have) refuse("Estoque insuficiente");
        return { ...p, loadout: { ...p.loadout, [item.id]: n } };
      }
      if (a.type === "buy") {
        if (have + n > item.stockMax) refuse(item.service ? "O preparo já está pronto" : "Estoque cheio");
        if (p.credits < item.cost * n) refuse("Créditos insuficientes");
        return {
          ...p,
          credits: p.credits - item.cost * n,
          inventory: { ...p.inventory, [item.id]: have + n },
          loadout: item.service ? { ...p.loadout, [item.id]: 1 } : p.loadout,
        };
      }
      if (item.service) refuse("O preparo clínico não é revendido");
      if (n > have) refuse("Estoque insuficiente");
      const inventory = { ...p.inventory, [item.id]: have - n };
      if (!inventory[item.id]) delete inventory[item.id];
      return { ...p, credits: p.credits + refundOf(item.cost) * n, inventory };
    }
    case "train":
      if (!starters.includes(a.species) || !evolution[a.species] || !p.collection.includes(a.species)) refuse("Esta espécie não treina");
      if (p.trained.includes(a.species)) refuse("Já treinado");
      if (p.credits < TRAIN_COST) refuse("Créditos insuficientes");
      return { ...p, credits: p.credits - TRAIN_COST, trained: [...p.trained, a.species] };
    case "equip": {
      if (!p.collection.includes(a.species)) refuse("Espécie fora da coleção");
      if (!moves[a.move] || !canLearn(a.species, a.move)) refuse("Esta linha não aprende esse golpe");
      if (!knownMoves(p, a.species).includes(a.move)) refuse("Golpe ainda não aprendido");
      return { ...p, rosterMeta: { ...p.rosterMeta, [familyOf(a.species)]: { ...memberMeta(p, a.species), equippedMoves: [a.move] } } };
    }
    case "study": {
      if (!p.collection.includes(a.species)) refuse("Espécie fora da coleção");
      // O nível só serve para aprender: estudar sem golpe pendente seria gastar por nada.
      if (knownMoves(p, a.species).length === learnsetOf(a.species).length) refuse(`${names[a.species]} já conhece todos os golpes`);
      return { ...p, researchSpent: spend(STUDY.cost), rosterMeta: gainXp(p, a.species, STUDY.xp) };
    }
    case "report": {
      const cost = reportCost[a.biome as Habitat] ?? refuse("Habitat desconhecido");
      if (p.reports.includes(a.biome)) refuse("Relatório já concluído");
      if (!playableWorlds.some((w) => w.biome === a.biome && (!w.flag || p.campaignFlags.includes(w.flag)))) refuse("Região ainda bloqueada");
      return { ...p, researchSpent: spend(cost), reports: [...p.reports, a.biome] };
    }
    default:
      return refuse("Ação desconhecida");
  }
}

/** Capítulos concluídos sem uma extração compatível no histórico. Só informa: nenhum progresso é retirado. */
export function auditCampaign(p: Progress & { history: RunResult[] }): string[] {
  const proven = (id: string) =>
    p.history.some(
      (h) =>
        h.outcome === "success" &&
        (h.missionId ? h.missionId === id : h.ticks !== 180 * 60) && // antes da V6.2 a Defesa, que dura exatamente 3 min, não gravava o modo
        !missionProblem(id, h, p.campaignFlags),
    );
  return campaignMissions.filter((m) => p.completedMissions.includes(m.id) && !proven(m.id)).map((m) => m.title);
}
