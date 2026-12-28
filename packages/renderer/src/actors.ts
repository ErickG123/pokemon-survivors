import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Vector2, Vector3, Vector4 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { Scene } from "@babylonjs/core/scene";
import type { Actor } from "../../game-core/src/index";
import { spriteCenterOffset } from "../../game-core/src/grounding";
import { spriteMaterial } from "./shaders";

/** Âncora: centro x, centro y, largura e altura da sombra de apoio no quadro. */
type Anchor = [number, number, number, number];
type Clip = {
  file: string; width: number; height: number; frames: number;
  durations: number[]; visibleHeight: number; anchors: Anchor[][];
};
type Clips = Record<string, Clip>;
let library: Record<string, { animations: Clips }> = {};
let loading: Promise<void> | undefined;
/** Os apoios de quase 500 espécies ficam em um arquivo à parte, lido uma vez antes da primeira cena. */
const loadLibrary = () =>
  (loading ??= import("../../game-content/data/sprites.json").then((m) => {
    library = m.default.species as unknown as typeof library;
  }));
export const clipsOf = (species: number): Clips | undefined => library[species]?.animations;

/** Quantos ticks o golpe ocupa na tela; o clipe é ajustado a essa janela, sempre a partir do primeiro quadro. */
const STRIKE_TICKS = 24;
/** Fração do clipe usada como preparação enquanto o inimigo carrega o golpe. */
const WINDUP_PART = 0.45;

export type Visual = {
  plane: Mesh;
  mat: ShaderMaterial;
  species: number;
  castTick: number;
  strikeTick: number;
  hurt: number;
  /** Posição desenhada: igual à simulação localmente, suavizada entre snapshots online. */
  at: Vector3;
  contact: { point: Vector3; right: number; up: number; dir: number; frame: number; width: number; height: number };
  age: number;
  boss?: boolean;
};
export type Look = {
  species?: number; scale?: number; dissolve?: number; hidden?: boolean;
  flash?: [number, number, number, number]; lift?: number;
};

export class SpriteActors {
  readonly visuals = new Map<number, Visual>();
  private textures = new Map<string, Texture>();
  constructor(private scene: Scene) {}

  private texture(file: string) {
    let t = this.textures.get(file);
    if (!t) {
      t = new Texture("/sprites/" + file, this.scene, true, true, Texture.NEAREST_SAMPLINGMODE);
      t.wrapU = t.wrapV = Texture.CLAMP_ADDRESSMODE;
      this.textures.set(file, t);
    }
    return t;
  }
  /** Carrega os atlas antes de a expedição começar: ninguém entra em cena só com a sombra. */
  async preload(species: number[]) {
    await loadLibrary();
    // Guarda só o elenco atual: com tantas espécies, texturas antigas não podem se acumular.
    const keep = new Set(species.flatMap((id) => Object.values(clipsOf(id) || {}).map((c) => c.file)));
    for (const [f, t] of this.textures) if (!keep.has(f)) {
      t.dispose();
      this.textures.delete(f);
    }
    const files = [...new Set(species)].flatMap((id) => Object.values(clipsOf(id) || {}).map((c) => c.file));
    await Promise.all(
      files.map(
        (f) =>
          new Promise<void>((done) => {
            const t = this.texture(f);
            if (t.isReady()) return done();
            t.onLoadObservable.addOnce(() => done());
            setTimeout(done, 6000);
          }),
      ),
    );
  }
  get(a: Actor): Visual {
    let v = this.visuals.get(a.id);
    if (v) return v;
    const plane = MeshBuilder.CreatePlane("actor-" + a.id, { size: 1 }, this.scene);
    plane.billboardMode = Mesh.BILLBOARDMODE_ALL;
    plane.isPickable = false;
    plane.alwaysSelectAsActiveMesh = true;
    const mat = spriteMaterial(this.scene, String(a.id));
    plane.material = mat;
    v = {
      plane, mat, species: a.species, castTick: -999, strikeTick: -999, hurt: 0, age: 0,
      at: new Vector3(a.x, 0, a.z),
      contact: { point: new Vector3(), right: 0, up: 0, dir: 0, frame: 0, width: 1, height: 1 },
    };
    this.visuals.set(a.id, v);
    return v;
  }
  private frame(clip: Clip, a: Actor, v: Visual, tick: number, state: string) {
    const total = clip.durations.reduce((s, n) => s + n, 0);
    let t: number;
    if (state !== "Attack") t = (tick + a.id * 7) % total;
    else if (a.windup > 0) t = (1 - Math.min(1, a.windup / 0.65)) * WINDUP_PART * total;
    else if (tick - v.strikeTick < STRIKE_TICKS * (1 - WINDUP_PART))
      t = (WINDUP_PART + (tick - v.strikeTick) / STRIKE_TICKS) * total;
    else t = ((tick - v.castTick) / STRIKE_TICKS) * total;
    let f = 0;
    while (f < clip.durations.length - 1 && t >= clip.durations[f]) t -= clip.durations[f++];
    return f;
  }
  draw(a: Actor, tick: number, ground: number, right: Vector3, up: Vector3, toward: Vector3, tint: Color3, look: Look = {}) {
    const v = this.get(a),
      species = look.species ?? a.species;
    const set = clipsOf(species);
    if (!set) return v;
    const striking =
      a.windup > 0 || tick - v.castTick < STRIKE_TICKS || tick - v.strikeTick < STRIKE_TICKS * (1 - WINDUP_PART);
    const state = striking ? "Attack" : a.state === "move" ? "Walk" : "Idle";
    const clip = set[state] || set.Idle;
    const pixel = (1.9 / set.Idle.visibleHeight) * (a.boss ? 1.45 : 1) * (look.scale ?? 1);
    const dir = (Math.round((Math.atan2(a.facing.x, a.facing.z) * 4) / Math.PI) + 8) % 8;
    const frame = this.frame(clip, a, v, tick, state),
      anchor = clip.anchors[dir][frame] || clip.anchors[dir][0];
    const [ax, ay, aw, ah] = anchor,
      o = spriteCenterOffset(clip.width, clip.height, { x: ax, y: ay, width: aw, height: ah }, pixel);
    const c = v.contact;
    c.point.set(v.at.x, ground, v.at.z);
    c.right = o.right;
    c.up = o.up + (look.lift || 0);
    c.dir = dir;
    c.frame = frame;
    c.width = aw * pixel;
    c.height = ah * pixel;
    v.boss = a.boss;
    // Câmera ortográfica: avançar no eixo de visão muda só a profundidade, então os pés não afundam na encosta.
    v.plane.position.copyFrom(c.point).addInPlace(right.scale(c.right)).addInPlace(up.scale(c.up)).addInPlace(toward.scale(0.62));
    v.plane.scaling.set(clip.width * pixel, clip.height * pixel, 1);
    const tex = this.texture(clip.file);
    v.plane.setEnabled(!look.hidden && tex.isReady());
    v.mat.setTexture("map", tex);
    v.mat.setVector4("rect", new Vector4(frame / clip.frames, 1 - (dir + 1) / 8, 1 / clip.frames, 1 / 8));
    v.mat.setVector2("texel", new Vector2(1 / (clip.width * clip.frames), 1 / (clip.height * 8)));
    v.mat.setColor3("tint", tint);
    const h = v.hurt > 0 ? Math.min(0.8, v.hurt * 7) : 0,
      f = look.flash || [1, 0.96, 0.9, h];
    v.mat.setVector4("flash", new Vector4(f[0], f[1], f[2], f[3]));
    v.mat.setFloat("dissolve", look.dissolve || 0);
    return v;
  }
  remove(id: number) {
    const v = this.visuals.get(id);
    if (!v) return;
    v.plane.dispose();
    v.mat.dispose();
    this.visuals.delete(id);
  }
  clear() {
    for (const id of [...this.visuals.keys()]) this.remove(id);
  }
  dispose() {
    this.clear();
    for (const t of this.textures.values()) t.dispose();
    this.textures.clear();
  }
}
