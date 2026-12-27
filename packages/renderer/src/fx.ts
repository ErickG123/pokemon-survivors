import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { BoundingInfo } from "@babylonjs/core/Culling/boundingInfo";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { Scene } from "@babylonjs/core/scene";
import { fxMaterial } from "./shaders";

export const Shape = {
  glow: 0, leaf: 1, streak: 2, ring: 3, slash: 4, telegraph: 5, star: 6,
  smoke: 7, active: 8, circle: 9, bar: 10, column: 11, pointer: 12,
} as const;
export type RGB = [number, number, number];
export const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

export type Particle = {
  x: number; y: number; z: number;
  vx?: number; vy?: number; vz?: number;
  gravity?: number; drag?: number;
  life: number; delay?: number;
  size: number; grow?: number; stretch?: number;
  rot?: number; spin?: number;
  color: RGB; to?: RGB; alpha?: number;
  shape: number; param?: number; flat?: boolean; add?: number;
};
const CAPACITY = 720;

/** Lote único de efeitos. `draw` é imediato (um quadro); `spawn` vive até acabar. Tudo sai em uma draw call. */
export class FxBatch {
  readonly mesh: Mesh;
  readonly material: ShaderMaterial;
  private live: (Particle & { age: number })[] = [];
  private count = 0;
  private pos = new Float32Array(CAPACITY * 12);
  private col = new Float32Array(CAPACITY * 16);
  private a = new Float32Array(CAPACITY * 16);
  private b = new Float32Array(CAPACITY * 16);

  constructor(scene: Scene) {
    this.mesh = new Mesh("fx-batch", scene);
    const uv = new Float32Array(CAPACITY * 8),
      idx = new Uint16Array(CAPACITY * 6);
    for (let i = 0; i < CAPACITY; i++) {
      uv.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8);
      const v = i * 4;
      idx.set([v, v + 1, v + 2, v, v + 2, v + 3], i * 6);
    }
    const data = new VertexData();
    data.positions = this.pos;
    data.indices = idx;
    data.uvs = uv;
    data.colors = this.col;
    data.applyToMesh(this.mesh, true);
    const engine = scene.getEngine();
    this.mesh.setVerticesBuffer(new VertexBuffer(engine, this.a, "fxA", true, false, 4));
    this.mesh.setVerticesBuffer(new VertexBuffer(engine, this.b, "fxB", true, false, 4));
    this.mesh.hasVertexAlpha = false;
    this.mesh.alwaysSelectAsActiveMesh = true;
    this.mesh.isPickable = false;
    this.mesh.setBoundingInfo(new BoundingInfo(new Vector3(-90, -5, -90), new Vector3(90, 20, 90)));
    this.material = fxMaterial(scene);
    this.mesh.material = this.material;
  }

  get active() {
    return this.live.length;
  }
  begin() {
    this.count = 0;
  }
  draw(
    x: number, y: number, z: number, w: number, h: number, shape: number, color: RGB, alpha: number,
    o: { rot?: number; flat?: boolean; param?: number; add?: number; mark?: number } = {},
  ) {
    if (this.count >= CAPACITY || alpha <= 0) return;
    const i = this.count++;
    for (let k = 0; k < 4; k++) {
      this.pos.set([x, y, z], (i * 4 + k) * 3);
      this.col.set([color[0], color[1], color[2], alpha], (i * 4 + k) * 4);
      this.a.set([w, h, o.rot || 0, o.flat ? 1 : 0], (i * 4 + k) * 4);
      this.b.set([shape, o.param || 0, o.add || 0, o.mark || 0], (i * 4 + k) * 4);
    }
  }
  spawn(p: Particle) {
    // Orçamento: o mais antigo cede lugar, sinais imediatos (telegraph, barras) nunca são cortados.
    if (this.live.length >= 420) this.live.shift();
    this.live.push({ ...p, age: -(p.delay || 0) });
  }
  step(dt: number) {
    let n = 0;
    for (const p of this.live) {
      p.age += dt;
      if (p.age >= p.life) continue;
      this.live[n++] = p;
      if (p.age < 0) continue;
      const drag = Math.max(0, 1 - (p.drag || 0) * dt);
      p.vx = (p.vx || 0) * drag;
      p.vz = (p.vz || 0) * drag;
      p.vy = (p.vy || 0) * drag - (p.gravity || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot = (p.rot || 0) + (p.spin || 0) * dt;
      const t = p.age / p.life,
        s = p.size * (1 + (p.grow || 0) * t),
        c = p.to
          ? ([0, 1, 2].map((k) => p.color[k] + (p.to![k] - p.color[k]) * t) as RGB)
          : p.color;
      this.draw(p.x, p.y, p.z, s, s * (p.stretch || 1), p.shape, c, (p.alpha ?? 1) * Math.min(1, (1 - t) * 2.2), {
        rot: p.rot, flat: p.flat, param: p.param, add: p.add,
      });
    }
    this.live.length = n;
  }
  end() {
    for (let i = this.count * 16; i < Math.min(this.a.length, this.last * 16); i += 4) this.a[i] = this.a[i + 1] = 0;
    this.last = this.count;
    this.mesh.updateVerticesData(VertexBuffer.PositionKind, this.pos, false, false);
    this.mesh.updateVerticesData(VertexBuffer.ColorKind, this.col, false, false);
    this.mesh.updateVerticesData("fxA", this.a, false, false);
    this.mesh.updateVerticesData("fxB", this.b, false, false);
    this.mesh.subMeshes[0].indexCount = Math.max(6, this.count * 6);
  }
  private last = 0;
  clear() {
    this.live.length = 0;
  }
}
