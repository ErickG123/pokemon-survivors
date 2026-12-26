import type { Point } from "./index";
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
