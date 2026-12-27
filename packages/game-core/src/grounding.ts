import type { Point, World } from "./types";
export type SpriteAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type SupportSurface = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y0: number;
  y1: number;
};
export function supportSlopeAt(p: Point, surfaces?: SupportSurface[]): number {
  const s = surfaces?.find(
    (s) => p.x >= s.minX && p.x < s.maxX && p.z >= s.minZ && p.z < s.maxZ,
  );
  return s ? (s.y1 - s.y0) / (s.maxX - s.minX) : 0;
}
/** Walking support for the flat terrain and thin trail overlays in the current scenes. */
export function supportAt(p: Point, surfaces?: SupportSurface[]): number {
  if (surfaces) {
    for (const s of surfaces)
      if (p.x >= s.minX && p.x < s.maxX && p.z >= s.minZ && p.z < s.maxZ)
        return s.y0 + ((s.y1 - s.y0) * (p.x - s.minX)) / (s.maxX - s.minX);
    return -0.05;
  }
  const main = Math.abs(p.x + 3) < 2.3 && Math.abs(p.z) < 34.5;
  const cross = Math.abs(p.z + 12) < 1.4 && p.x >= -19 && p.x <= 17;
  const alternate = Math.abs(p.x + 13) < 1.1 && Math.abs(p.z - 2) < 15.5;
  return main || cross || alternate ? -0.025 : -0.05;
}
/** Offset from the source frame's center to its contact point in camera space. */
export function spriteCenterOffset(
  width: number,
  height: number,
  anchor: SpriteAnchor,
  pixel: number,
) {
  return {
    right: (width / 2 - anchor.x) * pixel,
    up: (anchor.y - height / 2) * pixel,
  };
}

/** Campo de altura exportado pelo gerador Blender: 1 caractere por metro, a mesma malha que o renderer desenha. */
export type TerrainField = {
  x: number;
  z: number;
  cols: number;
  rows: number;
  base: number;
  step: number;
  water: number;
  data: string;
};
/** Ponte ou píer alinhado aos eixos; `arch` curva o tabuleiro ao longo de `axis`. */
export type Deck = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  y: number;
  arch?: number;
  axis: "x" | "z";
};
type Ground = Pick<World, "surfaces" | "terrain" | "decks">;

export function terrainHeight(f: TerrainField, x: number, z: number) {
  const gx = Math.min(Math.max(x - f.x, 0), f.cols - 1.001),
    gz = Math.min(Math.max(z - f.z, 0), f.rows - 1.001);
  const i = Math.floor(gx),
    j = Math.floor(gz),
    u = gx - i,
    v = gz - j;
  const at = (c: number, r: number) =>
    f.base + (f.data.charCodeAt(r * f.cols + c) - 35) * f.step;
  const a = at(i, j),
    c = at(i + 1, j + 1);
  // Mesma diagonal das faces da malha; bilinear simples afundaria os pés nas encostas.
  if (u >= v) {
    const b = at(i + 1, j);
    return a + (b - a) * u + (c - b) * v;
  }
  const d = at(i, j + 1);
  return a + (c - d) * u + (d - a) * v;
}

export function deckAt(w: Ground, p: Point): Deck | undefined {
  return w.decks?.find(
    (d) =>
      p.x >= d.minX && p.x <= d.maxX && p.z >= d.minZ && p.z <= d.maxZ,
  );
}

/** Altura de apoio dos pés em qualquer mundo; tabuleiros vencem o terreno quando estão acima dele. */
export function groundAt(w: Ground, p: Point): number {
  if (!w.terrain) return supportAt(p, w.surfaces);
  const h = terrainHeight(w.terrain, p.x, p.z),
    d = deckAt(w, p);
  if (!d) return h;
  const t =
    d.axis === "z"
      ? (p.z - d.minZ) / (d.maxZ - d.minZ)
      : (p.x - d.minX) / (d.maxX - d.minX);
  return Math.max(h, d.y + (d.arch || 0) * Math.sin(Math.PI * t));
}

/** Folga nas cabeceiras: o tabuleiro encosta na margem mesmo onde o talude ainda está úmido. */
const DECK_LIP = 0.7;
const overDeck = (w: Ground, p: Point, side: number) =>
  !!w.decks?.some((d) => {
    const lip = (axis: "x" | "z") => (d.axis === axis ? DECK_LIP : -side);
    return (
      p.x >= d.minX - lip("x") &&
      p.x <= d.maxX + lip("x") &&
      p.z >= d.minZ - lip("z") &&
      p.z <= d.maxZ + lip("z")
    );
  });

/** Líquido não sustenta criaturas terrestres, exceto sobre um tabuleiro. */
export function submerged(w: Ground, p: Point, r = 0): boolean {
  return (
    !!w.terrain &&
    terrainHeight(w.terrain, p.x, p.z) < w.terrain.water &&
    !overDeck(w, p, r * 0.6)
  );
}
