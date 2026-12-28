import { evolution, evolutionsOf, names, restricted, species as speciesOf, starters } from "../../game-content/src/index";
import { achievement, achievementsCatalog, type Metric } from "../../game-content/src/achievements";
import { campaignMissions } from "../../game-content/src/campaign";
import { gearOf, item as itemOf, itemList } from "../../game-content/src/items";
import { requirementText, venture } from "../../game-content/src/ventures";
import type { Habitat } from "../../game-content/src/encounters";
import { canLearn, familyOf, learnsetOf, levelForXp, MAX_LEVEL, moves, technique, xpForLevel } from "../../game-content/src/moves";
import { challengeOf, missingFlag, missionProblem, playableWorlds, reportCost, ventureProblem } from "../../game-content/src/worlds";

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
  /** Incursão ou evento concluído nesta saída. */
  venture?: string;
  coop?: boolean;
  /** Jogada em ritmo tranquilo. */
  assist?: boolean;
  /** Fatos do participante: avistamentos por espécie, formas alcançadas e contagens. */
  facts?: { seen: Record<number, number>; evolved: number[]; stats: Record<string, number> };
};
export type RosterMemberMeta = {
  permanentXp: number;
  level: number;
  learnedMoves: string[];
  equippedMoves: string[];
};
export type Supplies = Partial<Record<string, number>>;
/** Registro de uma espécie na Pokédex. Ter a criatura agora é outra coisa: isso é a coleção. */
export type DexEntry = {
  /** Encontros distintos em campo. */
  seen: number;
  /** Capturas extraídas. */
  caught: number;
  /** Já pertenceu ao jogador, por captura, evolução ou equipe inicial. */
  registered?: true;
  studied?: true;
};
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
  /** Conquistas alcançadas. */
  achievements: string[];
  /** Conquistas com a recompensa já resgatada. */
  claimed: string[];
  dex: Record<number, DexEntry>;
  /** Contagens de toda a vida, somadas de fatos do núcleo. */
  stats: Record<string, number>;
  /** Vezes que cada incursão ou evento foi concluído. */
  clears: Record<string, number>;
  /** Linhas que saem já na última forma. */
  mastered: number[];
  /** Peça equipada em cada criatura da coleção. Ela sai do estoque enquanto está em uso. */
  gear: Record<number, string>;
  /** Forma escolhida onde a linha se divide. */
  paths: Record<number, number>;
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
  claimed: [],
  dex: Object.fromEntries(starters.map((id) => [id, { seen: 0, caught: 0, registered: true }])),
  stats: {},
  clears: {},
  mastered: [],
  gear: {},
  paths: {},
  rosterMeta: {},
  reports: [],
});

const count = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const amounts = (v: unknown) =>
  Object.fromEntries(Object.entries((v && typeof v === "object" ? v : {}) as object).filter(([, n]) => count(n) && n > 0)) as Record<string, number>;
/** Entrada legível; quem já está na coleção sempre consta como registrado, sem inventar avistamentos nem capturas. */
function repairDex(dex: unknown, collection: number[]): Record<number, DexEntry> {
  const out: Record<number, DexEntry> = {};
  for (const [id, e] of Object.entries((dex && typeof dex === "object" ? dex : {}) as Record<string, Partial<DexEntry>>)) {
    if (!speciesOf(Number(id)) || !e) continue;
    out[Number(id)] = { seen: count(e.seen) ? e.seen : 0, caught: count(e.caught) ? e.caught : 0, ...(e.registered ? { registered: true } : {}), ...(e.studied ? { studied: true } : {}) };
  }
  for (const id of collection) if (speciesOf(id)) out[id] = { ...(out[id] || { seen: 0, caught: 0 }), registered: true };
  return out;
}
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
  const collection = p.collection || starters,
    gear: Progress["gear"] = {},
    loose: Record<string, number> = {};
  for (const [id, piece] of Object.entries(p.gear || {})) {
    if (typeof piece !== "string" || !gearOf(piece)) continue;
    // Peça de quem não está mais na coleção volta ao estoque, nunca some.
    if (collection.includes(Number(id))) gear[Number(id)] = piece;
    else loose[piece] = (loose[piece] || 0) + 1;
  }
  const inventory = amounts(p.inventory);
  for (const [id, n] of Object.entries(loose)) inventory[id] = (inventory[id] || 0) + n;
  const paths = Object.fromEntries(Object.entries(p.paths || {}).filter(([from, to]) => nextForms(Number(from)).includes(to)));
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
    claimed: strings(p.claimed),
    dex: repairDex(p.dex, p.collection || base.collection),
    stats: amounts(p.stats),
    clears: amounts(p.clears),
    mastered: Array.isArray(p.mastered) ? p.mastered.filter((x) => typeof x === "number" && !!speciesOf(x)) : [],
    inventory,
    gear,
    paths,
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

/** Formas seguintes que o jogador pode alcançar. */
export const nextForms = (id: number) => evolutionsOf(id).map((b) => b.to).filter((to) => !restricted(to));
/** Próxima forma permanente: a escolhida na base; sem escolha, a primeira da fonte. */
const nextForm = (p: Progress, id: number) => p.paths[id] || evolution[id];
/** Forma com que a linha começa a saída: a registrada, a seguinte se treinada, a última se dominada. */
export function startForm(p: Progress, id: number): number {
  const next = p.trained.includes(id) || p.mastered.includes(id) ? nextForm(p, id) || id : id;
  return p.mastered.includes(id) ? nextForm(p, next) || next : next;
}

/** Quanto sairia agora: o desejo, limitado pelo estoque e pela mochila. */
export const carried = (p: Progress, id: string) =>
  Math.min(p.loadout[id] || 0, p.inventory[id] || 0, itemOf(id)?.carryMax || 0);
const without = (inventory: Record<string, number>, id: string, n: number) => {
  const out = { ...inventory, [id]: (inventory[id] || 0) - n };
  if (!out[id]) delete out[id];
  return out;
};
/** Partida: tira do estoque o que vai na mochila e o custo do evento, uma única vez. Treino não leva nem gasta nada. */
export function depart<T extends Progress>(p: T, mode = "expedition", eventId?: string, pays = true): { progress: T; supplies: Supplies } {
  const supplies: Supplies = {};
  let inventory = { ...p.inventory };
  if (mode !== "training")
    for (const { id } of itemList) {
      const n = carried(p, id);
      if (!n) continue;
      supplies[id] = n;
      inventory = without(inventory, id, n);
    }
  if (eventId) {
    const v = venture(eventId),
      why = ventureProblem(eventId, v?.world || "", p.campaignFlags);
    if (why) refuse(why);
    if (v!.cost && pays) {
      if ((inventory[v!.cost.item] || 0) < v!.cost.quantity) refuse(`Faltam ${v!.cost.quantity} × ${itemOf(v!.cost.item)!.name}`);
      inventory = without(inventory, v!.cost.item, v!.cost.quantity);
    }
  }
  return { progress: { ...p, inventory }, supplies };
}
/** Devolve suprimentos de uma partida que não aconteceu. */
export function refund<T extends Progress>(p: T, supplies: Supplies): T {
  const inventory = { ...p.inventory };
  for (const [id, n] of Object.entries(supplies)) inventory[id] = (inventory[id] || 0) + (n || 0);
  return { ...p, inventory };
}

/** Soma ao estoque respeitando o limite. Estoque antigo acima dele não encolhe; só deixa de crescer. */
function store(inventory: Record<string, number>, gained: Record<string, number>) {
  const out = { ...inventory };
  for (const [id, n] of Object.entries(gained)) {
    const have = out[id] || 0,
      d = itemOf(id);
    if (d && count(n) && n > 0) out[id] = Math.max(have, Math.min(d.stockMax, have + n));
  }
  return out;
}

/** Valor atual de um fato, lido do progresso. Nada aqui vem da tela. */
export function metricOf(p: Progress, m: Metric): number {
  const entries = Object.values(p.dex);
  switch (m) {
    case "seen": return entries.filter((e) => e.seen > 0 || e.registered).length;
    case "registered": return entries.filter((e) => e.registered).length;
    case "studied": return entries.filter((e) => e.studied).length;
    case "captures": return Math.max(entries.reduce((n, e) => n + e.caught, 0), p.collection.filter((id) => !starters.includes(id)).length);
    case "chapters": return p.completedMissions.length;
    case "reports": return p.reports.length;
    case "ventures": return Object.entries(p.clears).reduce((n, [id, c]) => n + (venture(id)?.kind === "place" ? c : 0), 0);
    case "events": return Object.entries(p.clears).reduce((n, [id, c]) => n + (venture(id)?.kind === "event" ? c : 0), 0);
    default: return p.stats[m] || 0;
  }
}
/** Marca o que acabou de ser alcançado. Conquista não se perde. */
function award<T extends Progress>(p: T): T {
  const now = achievementsCatalog.filter((a) => !p.achievements.includes(a.id) && metricOf(p, a.metric) >= a.target).map((a) => a.id);
  return now.length ? { ...p, achievements: [...p.achievements, ...now] } : p;
}

/** Aplica o resultado. Quem chama garante que cada expedição passa por aqui uma vez. */
export function settle<T extends Progress>(p: T, r: RunResult, loot: Record<string, number> = {}): T {
  if (r.mode === "training") return p;
  const won = r.outcome === "success";
  const fits = won && r.missionId && !missionProblem(r.missionId, r, p.campaignFlags),
    mission = fits && !p.completedMissions.includes(r.missionId!) ? campaignMissions.find((m) => m.id === r.missionId) : undefined;
  const challenge = won ? challengeOf(r, p.campaignFlags) : undefined,
    first = challenge && !p.completedChallenges.includes(challenge.id) ? challenge : undefined;
  // Quem acompanhou sem ter liberado o lugar ajuda, mas não conclui por si.
  const v = won ? venture(r.venture) : undefined,
    cleared = v && v.requires.every((f) => p.campaignFlags.includes(f)) ? v : undefined,
    debut = cleared && !p.clears[cleared.id] ? cleared : undefined;
  const research = r.research + (mission?.bonusResearch || 0) + (debut?.first.research || 0);
  const flags = [...new Set([...p.campaignFlags, ...(mission ? [mission.grantFlag] : []), ...(debut?.grants ? [debut.grants] : [])])];
  const collection = [...new Set([...p.collection, ...r.captured])];
  const dex = { ...p.dex },
    note = (id: number, change: (e: DexEntry) => DexEntry) => {
      if (speciesOf(id)) dex[id] = change(dex[id] || { seen: 0, caught: 0 });
    };
  // Avistar vale mesmo na derrota; registrar, só com a equipe de volta.
  for (const [id, n] of Object.entries(r.facts?.seen || {})) if (count(n)) note(Number(id), (e) => ({ ...e, seen: e.seen + n }));
  if (won) {
    for (const id of r.captured) note(id, (e) => ({ ...e, caught: e.caught + 1, seen: Math.max(1, e.seen), registered: true }));
    for (const id of [...(r.team || []), ...(r.facts?.evolved || [])]) note(id, (e) => ({ ...e, registered: true }));
  }
  const stats = { ...p.stats },
    add = (k: string, n = 1) => { if (count(n) && n > 0) stats[k] = (stats[k] || 0) + n; };
  for (const [k, n] of Object.entries(r.facts?.stats || {})) if (won || k !== "evolutions") add(k, n);
  if (won) {
    add("extractions");
    if (r.coop) add("coopWins");
  }
  const inventory = won ? store(store(p.inventory, loot), debut?.first.items || {}) : { ...p.inventory };
  let rosterMeta = p.rosterMeta;
  for (const id of new Set((r.team || []).map(familyOf))) rosterMeta = gainXp({ ...p, rosterMeta }, id, r.research);
  return award({
    ...p,
    credits: p.credits + r.credits + (mission?.bonusCredits || 0) + (first?.bonusCredits || 0) + (debut?.first.credits || 0),
    research: p.research + research + (won && r.tonic ? Math.round(research * 0.2) : 0),
    collection,
    campaignFlags: flags,
    completedMissions: mission ? [...p.completedMissions, mission.id] : p.completedMissions,
    completedChallenges: first ? [...p.completedChallenges, first.id] : p.completedChallenges,
    discoveries: mission ? [...new Set([...p.discoveries, mission.regionId])] : p.discoveries,
    clears: cleared ? { ...p.clears, [cleared.id]: (p.clears[cleared.id] || 0) + 1 } : p.clears,
    dex,
    stats,
    inventory,
    rosterMeta,
  });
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
    /** Primeira conclusão de um lugar especial ou evento. */
    debut: Object.keys(after.clears).find((id) => !before.clears[id]),
    cleared: Object.keys(after.clears).find((id) => after.clears[id] !== (before.clears[id] || 0)),
    achievements: after.achievements.filter((a) => !before.achievements.includes(a)),
    /** Entradas novas na Pokédex. */
    sighted: Object.keys(after.dex).map(Number).filter((id) => after.dex[id].seen > 0 && !before.dex[id]?.seen && !before.dex[id]?.registered),
    registered: Object.keys(after.dex).map(Number).filter((id) => after.dex[id].registered && !before.dex[id]?.registered),
    opened: playableWorlds.filter((w) => !missingFlag(w, after.campaignFlags) && !!missingFlag(w, before.campaignFlags)).map((w) => w.file),
  };
}
export type Gains = ReturnType<typeof gainsOf>;

export const STUDY = { cost: 30, xp: 40 };
export const TRAIN_COST = 10;
/** Treinar uma linha capturada custa mais que as iniciais. */
export const trainCost = (id: number) => (starters.includes(id) ? TRAIN_COST : 30);
export const DEX_STUDY = 12;
/** Nível de técnica exigido pelo Cristal de Linhagem. */
export const MASTER_LEVEL = 5;
export type Action =
  | { type: "buy"; item: string; quantity?: number }
  | { type: "sell"; item: string; quantity?: number }
  | { type: "carry"; item: string; quantity: number }
  | { type: "train"; species: number }
  | { type: "equip"; species: number; move: string }
  | { type: "study"; species: number }
  | { type: "master"; species: number }
  | { type: "annotate"; species: number }
  | { type: "deliver"; item: string; quantity?: number }
  | { type: "claim"; achievement: string }
  | { type: "gear"; species: number; item?: string }
  | { type: "path"; species: number; to: number }
  | { type: "report"; biome: string };
/** Recusa com motivo legível; a tela e a API mostram a mesma frase. */
export class Rejected extends Error {}
const refuse = (why: string): never => {
  throw new Rejected(why);
};
export const refundOf = (cost: number) => Math.floor(cost * 0.5);

/** Única porta para compras, mochila, treino, golpes, laboratório e conquistas. */
export function applyAction<T extends Progress>(p: T, a: Action): T {
  return award(perform(p, a));
}
function perform<T extends Progress>(p: T, a: Action): T {
  const spend = (cost: number) => (researchBalance(p) < cost ? refuse("Pesquisa insuficiente") : p.researchSpent + cost);
  switch (a.type) {
    case "buy":
    case "sell":
    case "carry": {
      const item = itemOf(a.item) ?? refuse("Item desconhecido"),
        n = a.quantity ?? 1,
        have = p.inventory[item.id] || 0;
      if (!count(n) || (a.type !== "carry" && n === 0)) refuse("Quantidade inválida");
      if (a.type === "carry") {
        if (!item.carryMax) refuse("Este item fica na base");
        if (n > item.carryMax) refuse(`Só cabem ${item.carryMax} por saída`);
        if (n > have) refuse("Estoque insuficiente");
        return { ...p, loadout: { ...p.loadout, [item.id]: n } };
      }
      if (a.type === "buy") {
        const cost = item.cost ?? refuse("O posto não vende este item");
        if (item.requiresFlag && !p.campaignFlags.includes(item.requiresFlag)) refuse(requirementText(item.requiresFlag));
        if (have + n > item.stockMax) refuse(item.service ? "O preparo já está pronto" : "Estoque cheio");
        if (p.credits < cost * n) refuse("Créditos insuficientes");
        return {
          ...p,
          credits: p.credits - cost * n,
          stats: { ...p.stats, purchases: (p.stats.purchases || 0) + 1 },
          inventory: { ...p.inventory, [item.id]: have + n },
          loadout: item.service ? { ...p.loadout, [item.id]: 1 } : p.loadout,
        };
      }
      if (item.service) refuse("O preparo clínico não é revendido");
      const price = item.sell ?? refuse("O posto não compra este item");
      if (n > have) refuse("Estoque insuficiente");
      return { ...p, credits: p.credits + price * n, inventory: without(p.inventory, item.id, n) };
    }
    case "deliver": {
      const item = itemOf(a.item) ?? refuse("Item desconhecido"),
        n = a.quantity ?? 1,
        worth = item.study ?? refuse("O laboratório não estuda este item");
      if (!count(n) || n === 0) refuse("Quantidade inválida");
      if (n > (p.inventory[item.id] || 0)) refuse("Estoque insuficiente");
      return { ...p, research: p.research + worth * n, inventory: without(p.inventory, item.id, n) };
    }
    case "claim": {
      const won = achievement(a.achievement) ?? refuse("Conquista desconhecida");
      if (!p.achievements.includes(won.id)) refuse("Conquista ainda não alcançada");
      if (p.claimed.includes(won.id)) refuse("Recompensa já resgatada");
      return { ...p, claimed: [...p.claimed, won.id], credits: p.credits + (won.reward.credits || 0), research: p.research + (won.reward.research || 0), inventory: store(p.inventory, won.reward.items || {}) };
    }
    case "annotate": {
      const entry = p.dex[a.species];
      if (!entry?.registered) refuse("Registre a espécie primeiro");
      if (entry.studied) refuse("Estudo já concluído");
      return { ...p, researchSpent: spend(DEX_STUDY), dex: { ...p.dex, [a.species]: { ...entry, studied: true } } };
    }
    case "master": {
      if (!p.trained.includes(a.species)) refuse("Treine a linha primeiro");
      if (!evolution[nextForm(p, a.species)]) refuse("Esta linha não tem outra forma");
      if (p.mastered.includes(a.species)) refuse("Linha já dominada");
      if (memberMeta(p, a.species).level < MASTER_LEVEL) refuse(`Exige técnica nível ${MASTER_LEVEL}`);
      if (!p.inventory.lineage_crystal) refuse("Exige um Cristal de Linhagem");
      return { ...p, inventory: without(p.inventory, "lineage_crystal", 1), mastered: [...p.mastered, a.species] };
    }
    case "train":
      if (!evolution[a.species] || !p.collection.includes(a.species)) refuse("Esta espécie não treina");
      if (p.trained.includes(a.species)) refuse("Já treinado");
      if (p.credits < trainCost(a.species)) refuse("Créditos insuficientes");
      return { ...p, credits: p.credits - trainCost(a.species), trained: [...p.trained, a.species] };
    case "equip": {
      if (!p.collection.includes(a.species)) refuse("Espécie fora da coleção");
      if (!moves[a.move] || !canLearn(a.species, a.move)) refuse("Esta linha não aprende esse golpe");
      if (!knownMoves(p, a.species).includes(a.move)) refuse("Golpe ainda não aprendido");
      return { ...p, rosterMeta: { ...p.rosterMeta, [familyOf(a.species)]: { ...memberMeta(p, a.species), equippedMoves: [a.move] } } };
    }
    case "gear": {
      if (!p.collection.includes(a.species)) refuse("Espécie fora da coleção");
      const worn = p.gear[a.species];
      if ((a.item || undefined) === worn) refuse(worn ? "Já está em uso" : "Nenhum equipamento em uso");
      let inventory = p.inventory;
      const gear = { ...p.gear };
      delete gear[a.species];
      if (a.item) {
        if (!gearOf(a.item)) refuse("Este item não é um equipamento");
        if (!inventory[a.item]) refuse("Estoque insuficiente");
        inventory = without(inventory, a.item, 1);
        gear[a.species] = a.item;
      }
      if (worn) inventory = { ...inventory, [worn]: (inventory[worn] || 0) + 1 };
      return { ...p, inventory, gear };
    }
    case "path": {
      const from = a.species;
      if (nextForms(from).length < 2) refuse("Esta forma tem um só caminho");
      if (!nextForms(from).includes(a.to)) refuse("Forma inválida");
      return { ...p, paths: { ...p.paths, [from]: a.to } };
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
      if (!playableWorlds.some((w) => w.biome === a.biome && !missingFlag(w, p.campaignFlags))) refuse("Região ainda bloqueada");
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
