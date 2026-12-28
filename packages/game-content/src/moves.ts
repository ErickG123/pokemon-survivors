import reference from "../data/reference.json";
import type { EffectId } from "./effects";

/** Catálogo de técnicas do Field Atlas. Tudo aqui é executado por `strike` no núcleo: sem comportamento, não entra. */
export type MoveDefinition = {
  id: string;
  name: string;
  type: string;
  category: "physical" | "special";
  power: number;
  range: number;
  cooldown: number;
  /** Quantos alvos o golpe alcança. */
  targets: number;
  /** Cosseno do meio ângulo do cone; -1 acerta em volta. */
  arc: number;
  status?: { kind: EffectId; chance: number; seconds: number };
  /** Ticks de preparação entre a intenção e o golpe. */
  windup: number;
  /** Metros por segundo do projétil; sem isto, acerta no instante do golpe. */
  shot?: number;
  /** Metros que o alvo recua. */
  push?: number;
  /** Metros que o usuário avança antes de acertar. */
  dash?: number;
  fx: "element" | "claw" | "wave" | "rush" | "cloud";
  text: string;
};

/** Formatos de golpe: o mesmo esqueleto equilibrado muda de tipo, nome e efeito. */
type Shape = Omit<MoveDefinition, "id" | "name" | "type" | "text" | "status">;
const shapes = {
  bolt: { category: "special", power: 23, range: 8.5, cooldown: 1.6, targets: 1, arc: 0.82, windup: 8, shot: 21, fx: "element" },
  burst: { category: "special", power: 19, range: 5.5, cooldown: 2.3, targets: 5, arc: 0.1, windup: 13, fx: "wave" },
  field: { category: "special", power: 14, range: 5, cooldown: 2.5, targets: 6, arc: -1, windup: 13, fx: "cloud" },
  claw: { category: "physical", power: 29, range: 4.5, cooldown: 1.4, targets: 1, arc: 0.7, windup: 7, push: 1.2, fx: "claw" },
  sweep: { category: "physical", power: 26, range: 4.5, cooldown: 1.7, targets: 3, arc: 0.45, windup: 10, fx: "claw" },
  rush: { category: "physical", power: 25, range: 3.5, cooldown: 1.8, targets: 3, arc: 0.4, windup: 6, dash: 3, push: 1, fx: "rush" },
} as const satisfies Record<string, Shape>;
const causes: Partial<Record<EffectId, string>> = { burn: "queimar", poison: "envenenar", slow: "deixar lento", stun: "atordoar", frail: "fragilizar" };
const effect = (kind: EffectId, chance: number, seconds: number) => ({ kind, chance, seconds });
function make(id: string, name: string, type: string, shape: keyof typeof shapes, status?: MoveDefinition["status"]): MoveDefinition {
  const s: Shape = shapes[shape],
    how = { bolt: "Disparo longo em um alvo", burst: `Onda aberta que acerta até ${s.targets} alvos próximos`, field: `Campo em volta que atinge até ${s.targets} alvos`, claw: "Golpe forte em um alvo, que é empurrado", sweep: `Corte largo em até ${s.targets} alvos`, rush: `Avança ${s.dash} m e atropela até ${s.targets} alvos` }[shape];
  return { id, name, type, ...s, ...(status ? { status } : {}), text: `${how}${status ? `; pode ${causes[status.kind]}` : ""}.` };
}
/** Por tipo: a técnica especial e a física. */
const byType: Record<string, [MoveDefinition, MoveDefinition]> = {
  normal: [make("pulso-claro", "Pulso Claro", "normal", "burst"), make("encontrao", "Encontrão", "normal", "rush")],
  grass: [make("chuva-folhas", "Chuva de Folhas", "grass", "burst", effect("poison", 0.3, 3)), make("cipo-cortante", "Cipó Cortante", "grass", "sweep")],
  fire: [make("bola-brasa", "Bola de Brasa", "fire", "bolt", effect("burn", 0.35, 2)), make("garra-rubra", "Garra Rubra", "fire", "claw", effect("burn", 0.25, 2))],
  water: [make("jorro", "Jorro", "water", "bolt", effect("slow", 0.35, 2)), make("cauda-onda", "Cauda-Onda", "water", "sweep")],
  electric: [make("fagulha", "Fagulha", "electric", "bolt", effect("stun", 0.15, 0.7)), make("choque-corpo", "Choque de Corpo", "electric", "rush", effect("stun", 0.15, 0.6))],
  ice: [make("sopro-gelido", "Sopro Gélido", "ice", "burst", effect("slow", 0.6, 3)), make("presa-gelo", "Presa de Gelo", "ice", "claw", effect("slow", 0.5, 2))],
  fighting: [make("onda-punho", "Onda do Punho", "fighting", "bolt"), make("golpe-firme", "Golpe Firme", "fighting", "claw", effect("frail", 0.35, 4))],
  poison: [make("nevoa-acida", "Névoa Ácida", "poison", "field", effect("poison", 0.7, 4)), make("ferrao", "Ferrão", "poison", "claw", effect("poison", 0.5, 4))],
  ground: [make("jato-areia", "Jato de Areia", "ground", "burst", effect("slow", 0.4, 2)), make("tremor", "Tremor", "ground", "sweep", effect("stun", 0.12, 0.6))],
  flying: [make("rajada", "Rajada", "flying", "bolt"), make("mergulho-alado", "Mergulho Alado", "flying", "rush")],
  psychic: [make("onda-mental", "Onda Mental", "psychic", "bolt", effect("frail", 0.3, 4)), make("corte-psi", "Corte Psi", "psychic", "sweep")],
  bug: [make("zumbido", "Zumbido", "bug", "field", effect("frail", 0.4, 3)), make("pinca", "Pinça", "bug", "claw")],
  rock: [make("poeira-gema", "Poeira de Gema", "rock", "burst"), make("queda-pedra", "Queda de Pedra", "rock", "sweep", effect("frail", 0.25, 3))],
  ghost: [make("lume-frio", "Lume Frio", "ghost", "bolt", effect("frail", 0.35, 4)), make("passo-sombra", "Passo da Sombra", "ghost", "rush", effect("slow", 0.35, 2))],
  dragon: [make("sopro-drac", "Sopro Dracônico", "dragon", "burst"), make("garra-drac", "Garra Dracônica", "dragon", "claw")],
  dark: [make("pulso-breu", "Pulso de Breu", "dark", "bolt"), make("mordida-breu", "Mordida do Breu", "dark", "claw", effect("frail", 0.3, 4))],
  steel: [make("feixe-aco", "Feixe de Aço", "steel", "bolt"), make("cabeca-ferro", "Cabeçada de Ferro", "steel", "claw", effect("stun", 0.15, 0.6))],
  fairy: [make("brilho-feerico", "Brilho Feérico", "fairy", "burst"), make("danca-petala", "Dança de Pétala", "fairy", "sweep")],
};
const authored: MoveDefinition[] = [
  { id: "folhagem", name: "Folhagem", type: "grass", category: "special", power: 22, range: 7, cooldown: 1.4, targets: 3, arc: 0.82, windup: 7, status: effect("poison", 0.35, 2), fx: "element", text: "Leque que acerta até 3 alvos à frente; pode envenenar." },
  { id: "garra-verde", name: "Garra Verde", type: "grass", category: "physical", power: 30, range: 4.5, cooldown: 1.2, targets: 1, arc: 0.7, windup: 6, push: 1.6, fx: "claw", text: "Golpe curto e forte em um alvo, que é empurrado para trás." },
  { id: "brasa", name: "Brasa", type: "fire", category: "special", power: 24, range: 9, cooldown: 1.7, targets: 1, arc: 0.82, windup: 9, shot: 20, status: effect("burn", 0.35, 2), fx: "element", text: "Disparo longo em um alvo; pode queimar." },
  { id: "onda-calor", name: "Onda de Calor", type: "fire", category: "special", power: 19, range: 5.5, cooldown: 2.4, targets: 5, arc: 0.1, windup: 13, status: effect("burn", 0.5, 2), fx: "wave", text: "Onda aberta que acerta até 5 alvos próximos; queima com frequência." },
  { id: "jato-agua", name: "Jato d’água", type: "water", category: "special", power: 20, range: 8, cooldown: 1.1, targets: 1, arc: 0.82, windup: 6, shot: 24, status: effect("slow", 0.35, 2), fx: "element", text: "Jato rápido em um alvo; pode deixar lento." },
  { id: "impulso-mare", name: "Impulso Maré", type: "water", category: "physical", power: 25, range: 3.5, cooldown: 1.8, targets: 3, arc: 0.4, windup: 6, dash: 3, push: 1, fx: "rush", text: "Avança 3 m e atropela até 3 alvos no fim do movimento." },
  { id: "talho-pedra", name: "Talho de Pedra", type: "rock", category: "physical", power: 28, range: 4.5, cooldown: 1.6, targets: 2, arc: 0.6, windup: 11, fx: "claw", text: "Corte pesado que acerta até 2 alvos à frente." },
  { id: "investida", name: "Investida", type: "normal", category: "physical", power: 18, range: 6, cooldown: 1.5, targets: 1, arc: 0.82, windup: 6, fx: "claw", text: "Golpe simples em um alvo." },
  { id: "polen-calmante", name: "Pólen Calmante", type: "grass", category: "special", power: 12, range: 5, cooldown: 2.6, targets: 6, arc: -1, windup: 13, status: effect("slow", 0.8, 3), fx: "cloud", text: "Nuvem em volta que fere pouco e deixa quase todos lentos." },
];
export const moves: Record<string, MoveDefinition> = Object.fromEntries([...authored, ...Object.values(byType).flat()].map((m) => [m.id, m]));

const raw = reference.species as Record<string, { types: string[]; stats: number[] }>;
const parent = new Map((reference.evolutions as { from: number; to: number }[]).filter((e) => raw[e.from] && raw[e.to]).map((e) => [e.to, e.from]));
/** Forma inicial da linha evolutiva presente no elenco: golpes e experiência são da linha, não da forma. */
export const familyOf = (id: number): number => {
  const from = parent.get(id);
  return from === undefined ? id : familyOf(from);
};

type Lesson = { level: number; move: string };
/** Linhas com golpes escritos à mão; as demais seguem o tipo e o ataque mais forte. */
const authoredSets: Record<number, Lesson[]> = {
  906: [{ level: 1, move: "folhagem" }, { level: 3, move: "garra-verde" }],
  909: [{ level: 1, move: "brasa" }, { level: 3, move: "onda-calor" }],
  912: [{ level: 1, move: "jato-agua" }, { level: 3, move: "impulso-mare" }],
  900: [{ level: 1, move: "talho-pedra" }],
  930: [{ level: 1, move: "investida" }, { level: 3, move: "polen-calmante" }],
};
const cache = new Map<number, Lesson[]>();
/** Nível permanente em que cada golpe é aprendido. */
export function learnsetOf(id: number): Lesson[] {
  const root = familyOf(id),
    known = authoredSets[root] || cache.get(root);
  if (known) return known;
  const s = raw[root];
  if (!s) return [{ level: 1, move: "investida" }];
  const strong = s.stats[3] > s.stats[1] ? 0 : 1,
    [first, second] = s.types,
    set: Lesson[] = [{ level: 1, move: byType[first][strong].id }, { level: 3, move: byType[first][1 - strong].id }];
  if (second) set.push({ level: 5, move: byType[second][strong].id });
  cache.set(root, set);
  return set;
}
export const canLearn = (id: number, move: string) => learnsetOf(id).some((l) => l.move === move);
/** Técnica em uso: a equipada, se a espécie puder tê-la; senão a inicial. */
export const technique = (id: number, equipped?: string): MoveDefinition =>
  moves[equipped && canLearn(id, equipped) ? equipped : learnsetOf(id)[0].move];

export const MAX_LEVEL = 10;
export const xpForLevel = (level: number) => 20 * level * (level - 1);
export const levelForXp = (xp: number) => {
  let level = 1;
  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level++;
  return level;
};
