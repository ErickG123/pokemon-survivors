import type { World } from "./index";
export const groundingTrack: World = {
  seed: 0,
  bounds: [-11, 9, -5, 5],
  spawn: { x: -9, z: 0 },
  objective: { x: 8.5, z: 0 },
  exit: { x: -9, z: 0 },
  colliders: [{ x: 0, z: 4, r: 0.72, kind: "rock" }],
  surfaces: [
    { minX: -5, maxX: 1, minZ: -2, maxZ: 2, y0: -0.05, y1: 0.75 },
    { minX: 1, maxX: 5, minZ: -2, maxZ: 2, y0: 0.75, y1: 0.75 },
    { minX: 5, maxX: 6, minZ: -2, maxZ: 2, y0: 0.55, y1: 0.55 },
    { minX: 6, maxX: 7, minZ: -2, maxZ: 2, y0: 0.35, y1: 0.35 },
    { minX: 7, maxX: 8, minZ: -2, maxZ: 2, y0: 0.15, y1: 0.15 },
  ],
};
