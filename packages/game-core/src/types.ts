import type { Deck, SupportSurface, TerrainField } from "./grounding";
import type { RunResult, Supplies } from "../../contracts/src/progress";
import type { Rarity } from "../../game-content/src/encounters";

export type { RunResult };

export type Point = { x: number; z: number };
export type Collider = Point & { r: number; kind: string };
export type World = {
  seed: number;
  worldVersion?: number;
  biome?: string;
  /** Composição do cenário (vários layouts podem dividir o mesmo bioma de fauna). */
  layout?: string;
  colliders: Collider[];
  bounds: number[];
  spawn: Point;
  objective: Point;
  exit: Point;
  surfaces?: SupportSurface[];
  paths?: { points: Point[]; width: number }[];
  waterRegions?: { x: number; z: number; w: number; d: number; kind?: "water" | "lava" }[];
  landmarks?: { x: number; z: number; kind: string }[];
  terrain?: TerrainField;
  decks?: Deck[];
  liquid?: "water" | "lava";
};
export type Command = {
  move: Point;
  aim: Point;
  attack?: boolean;
  autoAttack?: boolean;
  skill?: boolean;
  dodge?: boolean;
  interact?: boolean;
  capture?: boolean;
  swap?: number;
  upgrade?: number;
  /** Oferta a que `upgrade` responde, em sessão cooperativa. */
  offer?: number;
};
export type Actor = Point & {
  id: number;
  species: number;
  hp: number;
  maxHp: number;
  team: "party" | "wild";
  cooldown: number;
  skillCd: number;
  dodgeCd: number;
  dodgeTime?: number;
  dodgeDir?: Point;
  invulnerable: number;
  attackCd: number;
  facing: Point;
  boss?: boolean;
  encounterId?: string;
  spawnReason?: string;
  rarity?: Rarity;
  capturable?: boolean;
  windup: number;
  state: "idle" | "move" | "cast" | "hurt" | "down";
  status: number;
  statusKind?: "burn" | "slow" | "poison";
  statusSource?: number;
  /** Tick até o qual a criatura está contida na esfera: não age e não sofre dano. */
  containedUntil?: number;
  /** Técnica equipada, definida na partida. */
  move?: string;
  /** Melhorias individuais, usadas em sessão cooperativa. */
  power?: number;
  rangeBonus?: number;
  speedBonus?: number;
  upgrades?: Partial<Record<Upgrade, number>>;
  offers?: Offer[];
  /** Vezes que ainda pode se levantar ao cair (preparo clínico). */
  breath?: number;
  /** Tick em que a cura da passiva volta a valer. */
  mendAt?: number;
};
export type Event = {
  tick: number;
  kind: string;
  from?: number;
  to?: number;
  amount?: number;
  at?: Point;
  type?: string;
  toAt?: Point;
  /** Eficácia de tipo aplicada pelo núcleo ao dano deste golpe. */
  mult?: number;
  /** Técnica usada, em eventos de lançamento. */
  move?: string;
};
export type Offer = { id: number; options: Upgrade[]; until: number };
export type Upgrade = "power" | "heal" | "range" | "speed";
export const upgradeLabels: Record<Upgrade, string> = {
  power: "Potência +3",
  heal: "Recuperar 25 de vida",
  range: "Alcance +1 m",
  speed: "Velocidade +0,3",
};
export type Mode =
  | "expedition"
  | "training"
  | "survivors"
  | "endless"
  | "bossrush";
export type Run = {
  mode?: Mode;
  contentVersion?: number;
  /** Definida na partida e copiada para o resultado; nada no jogo a altera depois. */
  readonly missionId?: string;
  coop?: boolean;
  /** Espécies que partiram, antes de evoluir em campo. */
  crew?: number[];
  /** O que saiu na mochila. Em sessão cooperativa, um por participante. */
  supplies?: Supplies[];
  /** Vezes que a equipe local ainda pode se levantar. */
  breath?: number;
  /** Coletas por participante. */
  lootBy?: Record<number, Record<string, number>>;
  offerSeq?: number;
  offers?: Upgrade[];
  upgrades?: Partial<Record<Upgrade, number>>;
  rerolls?: number;
  rangeBonus?: number;
  speedBonus?: number;
  wave?: number;
  id: string;
  tick: number;
  rng: number;
  world: World;
  actors: Actor[];
  active: number;
  swapCd: number;
  phase: "active" | "extracting" | "result";
  extract: number;
  contract: "research" | "defense";
  progress: number;
  xp: number;
  level: number;
  choices: boolean;
  power: number;
  pending: number[];
  balls: number;
  events: Event[];
  damage: number;
  defeated: number;
  spawnCd: number;
  /** Rastro recente do líder: companheiros sem linha direta voltam por ele. */
  trail?: Point[];
  encounterHistory?: Record<string, { count: number; tick: number }>;
  captureSuspend?: { targetId: number; untilTick: number };
  drops?: { id: number; itemId: string; x: number; z: number }[];
  lootSatchel?: Record<string, number>;
  result?: RunResult;
};

export const DT = 1 / 60;

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);

export function random(r: { rng: number }) {
  r.rng = (Math.imul(r.rng, 1664525) + 1013904223) >>> 0;
  return r.rng / 4294967296;
}

export function unit(v: Point): Point {
  const l = Math.hypot(v.x, v.z);
  return l > 0 ? { x: v.x / l, z: v.z / l } : { x: 0, z: 0 };
}

export function emit(r: Run, e: Omit<Event, "tick">) {
  r.events.push({ ...e, tick: r.tick });
  if (r.events.length > 160) r.events.shift();
}

export function makeActor(
  id: number,
  species: number,
  team: Actor["team"],
  p: Point,
  boss = false,
): Actor {
  const maxHp = team === "party" ? 100 : boss ? 180 : 36;
  return {
    ...p,
    id,
    species,
    team,
    hp: maxHp,
    maxHp,
    cooldown: 0,
    skillCd: 0,
    dodgeCd: 0,
    invulnerable: 0,
    attackCd: 0,
    facing: { x: 0, z: -1 },
    boss,
    windup: 0,
    state: "idle",
    status: 0,
  };
}
