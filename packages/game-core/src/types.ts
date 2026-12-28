import type { Deck, SupportSurface, TerrainField } from "./grounding";
import type { RunResult, Supplies } from "../../contracts/src/progress";
import type { Rarity } from "../../game-content/src/encounters";
import type { EffectId } from "../../game-content/src/effects";

export type { RunResult };

export type Point = { x: number; z: number };
export type Collider = Point & { r: number; kind: string; /** Portão a que este sólido pertence. */ gate?: string };
export type Gate = Point & { id: string; w: number; d: number; /** Passagem de maré: fica alagada quando a maré está neste nível. */ tide?: 0 | 1; /** Barra ao longo de z em vez de x. */ axis?: "z" };
/** Sala interna alcançada por porta: tem luz própria e não chove dentro. */
export type Room = Point & { id: string; w: number; d: number };
/** Fissura que sopra em ritmo fixo. */
export type Vent = Point & { r: number; period: number; phase: number; /** Válvula que a cala. */ valve?: string };
/** Corrente de vento: retângulo que empurra a equipe enquanto a rajada dura. */
export type Wind = Point & { w: number; d: number; dx: number; dz: number; period: number; phase: number };
export type GrassZone = Point & { id: string; r: number };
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
  /** Pontos de interação gerados com o mundo. */
  pois?: Poi[];
  /** Capim alto: quem atravessa agita o que se esconde ali. */
  grass?: GrassZone[];
  gates?: Gate[];
  /** Lugares nomeados onde as incursões posicionam criaturas. */
  anchors?: Record<string, Point>;
  /** Teto instável: áreas em que blocos caem perto da equipe. */
  hazards?: (Point & { r: number })[];
  vents?: Vent[];
  winds?: Wind[];
  rooms?: Room[];
  /** Limites do minimapa, quando diferem dos do mundo. */
  chart?: number[];
  /** Interior: sem chuva e com luz própria. */
  indoor?: boolean;
};
/** Golpe em preparação: vira dano só no tick `at`. */
export type Action = { cast: number; skill: boolean; dir: Point; at: number; target?: number };
export type Shot = Point & {
  id: number;
  from: number;
  team: Actor["team"];
  dir: Point;
  speed: number;
  left: number;
  type: string;
  power: number;
  category: "physical" | "special";
  skill: boolean;
  cast: number;
};
/** Tentativa de captura: o custo sai no lançamento, o desfecho é sorteado só em `resolve`. */
/** Área marcada que explode no tick `at`. Serve a chefes e ao teto das grutas. */
export type Blast = Point & { id: number; r: number; start: number; at: number; power: number; type: string; from?: number };
export type ActiveEffect = { id: EffectId; until: number; next: number; stacks: number; source?: number };
/** Linha na água: a fisgada só vale entre `bite` e `until`. */
export type Line = Point & { poi: string; bite: number; until: number };
export type VentureState = {
  id: string;
  stage: number;
  /** Pontos já resolvidos na etapa atual. */
  lit: string[];
  /** Ordem sorteada das lanternas. */
  order: string[];
  /** Sinais já lidos: revelam a posição de cada lanterna. */
  read: string[];
  deadline?: number;
  boss?: number;
  /** Último portão aberto: é dali que a equipe recomeça. */
  checkpoint?: Point;
  /** Nível atual da maré, em incursões com comportas. */
  tide?: 0 | 1;
  /** Posição atual e posição certa de cada disco, em quartos de volta. */
  turn?: Record<string, number>;
  want?: Record<string, number>;
  /** Tick a partir do qual cada disco ou alavanca aceita outro toque. */
  rest?: Record<string, number>;
  /** Vezes que a equipe ainda pode recomeçar. */
  rally: number;
};
export type Attempt = { id: number; by: number; target: number; at: number; resolve: number; from: Point };
export type Mind = { mode: "idle" | "alert" | "hunt" | "return"; home: Point; until: number; way?: Point; wayUntil?: number };
export type Poi = Point & { id: string; kind: "sample" | "cache" | "lab" | "clinic" | "supply" | "training" | "berry" | "herb" | "ore" | "fishing" | "sign" | "lantern" | "crystal" | "lever" | "dial" | "valve" | "door" | "dock"; /** Destino de uma porta. */ to?: Point; /** Onde a boia flutua. */ at?: Point };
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
  /** Item a usar agora. */
  use?: string;
  /** Evoluir uma criatura da equipe para uma das formas possíveis. */
  evolve?: { actor: number; to: number };
  /** O jogador quer decidir cada evolução, mesmo com um só caminho. */
  holdEvolve?: boolean;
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
  /** Último golpe atravessado em esquiva. */
  evadedAt?: number;
  attackCd: number;
  facing: Point;
  boss?: boolean;
  encounterId?: string;
  spawnReason?: string;
  rarity?: Rarity;
  capturable?: boolean;
  windup: number;
  state: "idle" | "move" | "cast" | "hurt" | "down";
  effects?: ActiveEffect[];
  /** Tick até o qual cada efeito é recusado. */
  immune?: Partial<Record<EffectId, number>>;
  /** Recarga compartilhada dos itens de campo. */
  useCd?: number;
  /** Próxima área marcada por um chefe em fúria. */
  blastAt?: number;
  /** Regra própria de captura de um chefe de evento. */
  conquest?: { maxHp: number; chance: number };
  /** Participantes que já o avistaram. */
  noticed?: number[];
  /** Tick até o qual a criatura está contida na esfera: não age e não sofre dano. */
  containedUntil?: number;
  action?: Action;
  /** Comportamento do selvagem. */
  mind?: Mind;
  /** Golpe telegrafado do selvagem enquanto `windup` corre. */
  attack?: { kind: "slam" | "shot" | "charge" | "fan"; dir: Point; reach: number; full: number };
  charge?: { dir: Point; left: number; hit: number[] };
  /** Evoluções a que tem direito e ainda não usou. */
  owed?: number;
  /** Equipamento, definido na partida. */
  gear?: string;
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
  /** Identidade do lançamento: preparação, golpe e acertos compartilham o número. */
  cast?: number;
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
  /** A relíquia está selada enquanto o guardião estiver de pé. */
  readonly guarded?: boolean;
  coop?: boolean;
  /** Ritmo tranquilo: menos dano recebido e recompensa menor. Só no jogo local. */
  readonly assist?: boolean;
  /** Embarque em andamento por um cais em vez do círculo. */
  leaving?: Point;
  /** Tick a partir do qual outro selvagem comum pode avisar um golpe. */
  strikeAt?: number;
  /** Dano sofrido pela equipe, por origem: espécie (`s609`) ou elemento do cenário (`tfire`). */
  hurtBy?: Record<string, number>;
  /** Quem conteve cada criatura, em sessão cooperativa. */
  caughtBy?: Record<number, number[]>;
  /** Espécies que partiram, antes de evoluir em campo. */
  crew?: number[];
  /** O que saiu na mochila. Em sessão cooperativa, um por participante. */
  supplies?: Supplies[];
  /** Vezes que a equipe local ainda pode se levantar. */
  breath?: number;
  /** Semente das recompensas: cada fonte tem o próprio sorteio, repetível e independente da ordem. */
  lootSeed?: number;
  /** Espécies que podem aparecer nesta saída. */
  cast?: number[];
  /** Itens de campo levados, por participante. */
  belts?: Record<number, Record<string, number>>;
  /** Fatos por participante: alimentam Pokédex e conquistas. */
  facts?: Record<number, Record<string, number>>;
  sightings?: Record<number, Record<number, number>>;
  evolved?: number[];
  venture?: VentureState;
  blasts?: Blast[];
  hazardAt?: number;
  lines?: Record<number, Line>;
  /** Agitações por área de capim. */
  stirred?: Record<string, { n: number; ready: number }>;
  rustles?: (Point & { at: number })[];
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
  seq?: number;
  shots?: Shot[];
  attempts?: Attempt[];
  /** Pontos já usados nesta saída. */
  opened?: string[];
  drops?: { id: number; itemId: string; quantity?: number; x: number; z: number }[];
  lootSatchel?: Record<string, number>;
  result?: RunResult;
};

export const DT = 1 / 60;
export const nextId = (r: { seq?: number }) => (r.seq = (r.seq || 0) + 1);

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
  const maxHp = team === "party" ? 100 : boss ? 180 : 50;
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
  };
}

/** Dono dos ganhos: no jogo local, a equipe inteira é um participante só. */
export const ownerOf = (r: Run, a: { id: number }) => (r.coop ? a.id : 1);
export function tally(r: Run, a: { id: number }, fact: string, n = 1) {
  const own = ((r.facts ??= {})[ownerOf(r, a)] ??= {});
  own[fact] = (own[fact] || 0) + n;
}
