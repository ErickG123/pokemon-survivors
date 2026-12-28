/** Catálogo de técnicas do Field Atlas. Tudo aqui é executado por `strike` no núcleo: sem comportamento, não entra. */
export type StatusKind = "burn" | "slow" | "poison";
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
  status?: { kind: StatusKind; chance: number; seconds: number };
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

const list: MoveDefinition[] = [
  { id: "folhagem", name: "Folhagem", type: "grass", category: "special", power: 22, range: 7, cooldown: 1.4, targets: 3, arc: 0.82, windup: 7, status: { kind: "poison", chance: 0.35, seconds: 2 }, fx: "element", text: "Leque que acerta até 3 alvos à frente; pode envenenar." },
  { id: "garra-verde", name: "Garra Verde", type: "grass", category: "physical", power: 30, range: 4.5, cooldown: 1.2, targets: 1, arc: 0.7, windup: 6, push: 1.6, fx: "claw", text: "Golpe curto e forte em um alvo, que é empurrado para trás." },
  { id: "brasa", name: "Brasa", type: "fire", category: "special", power: 24, range: 9, cooldown: 1.7, targets: 1, arc: 0.82, windup: 9, shot: 20, status: { kind: "burn", chance: 0.35, seconds: 2 }, fx: "element", text: "Disparo longo em um alvo; pode queimar." },
  { id: "onda-calor", name: "Onda de Calor", type: "fire", category: "special", power: 19, range: 5.5, cooldown: 2.4, targets: 5, arc: 0.1, windup: 13, status: { kind: "burn", chance: 0.5, seconds: 2 }, fx: "wave", text: "Onda aberta que acerta até 5 alvos próximos; queima com frequência." },
  { id: "jato-agua", name: "Jato d’água", type: "water", category: "special", power: 20, range: 8, cooldown: 1.1, targets: 1, arc: 0.82, windup: 6, shot: 24, status: { kind: "slow", chance: 0.35, seconds: 2 }, fx: "element", text: "Jato rápido em um alvo; pode deixar lento." },
  { id: "impulso-mare", name: "Impulso Maré", type: "water", category: "physical", power: 25, range: 3.5, cooldown: 1.8, targets: 3, arc: 0.4, windup: 6, dash: 3, push: 1, fx: "rush", text: "Avança 3 m e atropela até 3 alvos no fim do movimento." },
  { id: "talho-pedra", name: "Talho de Pedra", type: "rock", category: "physical", power: 28, range: 4.5, cooldown: 1.6, targets: 2, arc: 0.6, windup: 11, fx: "claw", text: "Corte pesado que acerta até 2 alvos à frente." },
  { id: "investida", name: "Investida", type: "normal", category: "physical", power: 18, range: 6, cooldown: 1.5, targets: 1, arc: 0.82, windup: 6, fx: "claw", text: "Golpe simples em um alvo." },
  { id: "polen-calmante", name: "Pólen Calmante", type: "grass", category: "special", power: 12, range: 5, cooldown: 2.6, targets: 6, arc: -1, windup: 13, status: { kind: "slow", chance: 0.8, seconds: 3 }, fx: "cloud", text: "Nuvem em volta que fere pouco e deixa quase todos lentos." },
];
export const moves: Record<string, MoveDefinition> = Object.fromEntries(list.map((m) => [m.id, m]));

const family: Record<number, number> = { 907: 906, 908: 906, 910: 909, 911: 909, 913: 912, 914: 912 };
/** Forma inicial da linha evolutiva: golpes e experiência são da linha, não da forma. */
export const familyOf = (id: number) => family[id] ?? id;

/** Nível permanente em que cada golpe é aprendido. */
export const learnsets: Record<number, { level: number; move: string }[]> = {
  906: [{ level: 1, move: "folhagem" }, { level: 3, move: "garra-verde" }],
  909: [{ level: 1, move: "brasa" }, { level: 3, move: "onda-calor" }],
  912: [{ level: 1, move: "jato-agua" }, { level: 3, move: "impulso-mare" }],
  900: [{ level: 1, move: "talho-pedra" }],
  902: [{ level: 1, move: "investida" }],
  930: [{ level: 1, move: "investida" }, { level: 3, move: "polen-calmante" }],
};
export const learnsetOf = (id: number) => learnsets[familyOf(id)] || [{ level: 1, move: "investida" }];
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
