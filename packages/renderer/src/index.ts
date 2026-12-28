import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Matrix, Quaternion, Vector2, Vector3, Vector4 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import "@babylonjs/core/Culling/ray";
import { VertexData } from "@babylonjs/core/Meshes/mesh.vertexData";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import type { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import type { BaseTexture } from "@babylonjs/core/Materials/Textures/baseTexture";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader";
import type { AssetContainer } from "@babylonjs/core/assetContainer";
import "@babylonjs/loaders/glTF/2.0/glTFLoader";
import "@babylonjs/loaders/glTF/2.0/Extensions/KHR_mesh_quantization";
import { captureBlocker, environment, FAN, gateShut, groundAt, gusting, techniqueOf, ventureOf, type Actor, type Event, type Poi, type Point, type Run, type World } from "../../game-core/src/index";
import { SpriteActors, type Look } from "./actors";
import { CombatFx, drawCapture, drawEvolve, type CaptureScene, type EvolveScene } from "./combat-fx";
import { FxBatch, rgb, Shape, type RGB } from "./fx";
import { elements } from "../../game-content/src/index";
import { item, tiers } from "../../game-content/src/items";
import { driftMaterial, groundMaterial, liquidMaterial, propsMaterial } from "./shaders";

export type Quality = "low" | "medium" | "high";
export type ViewOptions = { reduced?: boolean; title?: boolean; remote?: boolean };
export type GroundWorld = Pick<World, "terrain" | "decks" | "surfaces" | "bounds" | "liquid" | "biome">;

/** Atmosfera por bioma: cor da água e partículas do ar. `drift` = cor, forma, tamanho e movimento. */
const moods: Record<string, { shallow: string; deep: string; drift?: { color: [number, number, number, number]; shape: number; size: [number, number]; motion: [number, number, number, number]; count: number } }> = {
  forest: { shallow: "#5fb0a4", deep: "#23697f", drift: { color: [0.96, 0.84, 0.42, 0.85], shape: 1, size: [0.09, 0.15], motion: [0.7, -0.35, 0.25, 0.9], count: 70 } },
  coast: { shallow: "#74cfc4", deep: "#1f7f9c", drift: { color: [1, 1, 0.94, 0.5], shape: 0, size: [0.06, 0.06], motion: [1.4, 0.1, 0.2, 0.6], count: 40 } },
  base: { shallow: "#6cbcb0", deep: "#2a7690", drift: { color: [0.97, 0.76, 0.78, 0.85], shape: 1, size: [0.08, 0.11], motion: [0.6, -0.4, 0.2, 0.8], count: 50 } },
  caldera: { shallow: "#ff9a3c", deep: "#7a2410", drift: { color: [1, 0.56, 0.2, 0.95], shape: 0, size: [0.07, 0.07], motion: [0.35, 0.9, -0.15, 0.7], count: 110 } },
  observatory: { shallow: "#7fb2c8", deep: "#2c4f80", drift: { color: [0.86, 0.93, 1, 0.8], shape: 0, size: [0.07, 0.07], motion: [0.3, -0.25, 0.15, 0.6], count: 80 } },
  memorial: { shallow: "#5b8a9c", deep: "#1f3550", drift: { color: [0.74, 0.86, 1, 0.8], shape: 0, size: [0.08, 0.08], motion: [0.25, 0.22, 0.12, 0.9], count: 90 } },
  veil: { shallow: "#3a3560", deep: "#17142c", drift: { color: [0.72, 0.68, 1, 0.55], shape: 0, size: [0.06, 0.06], motion: [0.12, 0.2, 0.08, 0.7], count: 60 } },
  echo: { shallow: "#4fd0d8", deep: "#0f4a66", drift: { color: [0.55, 0.95, 0.95, 0.7], shape: 0, size: [0.06, 0.06], motion: [0.1, 0.3, 0.06, 0.8], count: 80 } },
  tide: { shallow: "#4fc0c8", deep: "#0f4a5c", drift: { color: [0.62, 0.95, 0.98, 0.7], shape: 0, size: [0.06, 0.06], motion: [0.1, 0.35, 0.06, 0.8], count: 70 } },
  ember: { shallow: "#ff9a3c", deep: "#7a2410", drift: { color: [1, 0.56, 0.2, 0.95], shape: 0, size: [0.07, 0.07], motion: [0.25, 1.0, -0.1, 0.8], count: 120 } },
  wind: { shallow: "#a8d4e8", deep: "#5a93b8", drift: { color: [1, 1, 1, 0.75], shape: 0, size: [0.16, 0.05], motion: [2.6, 0.05, 0.3, 0.4], count: 80 } },
  horizon: { shallow: "#5a62b0", deep: "#1a1c48", drift: { color: [1, 0.92, 0.66, 0.8], shape: 0, size: [0.06, 0.06], motion: [0.08, 0.12, 0.05, 0.9], count: 110 } },
};
const DEVICES: Poi["kind"][] = ["sign", "lantern", "crystal", "dial", "valve", "lever"];
const SUN = new Vector3(-0.45, 0.8, 0.42).normalize();
const CAMERA_BETA = 0.96;
const VIEW = 8.8;

export class WorldRenderer {
  readonly engine: Engine;
  readonly scene: Scene;
  readonly camera: ArcRotateCamera;
  readonly actors: SpriteActors;
  private world?: GroundWorld;
  private container?: AssetContainer;
  private surfaces: ShaderMaterial[] = [];
  private props?: ShaderMaterial;
  private fx: FxBatch;
  private combat: CombatFx;
  private shadows: Mesh;
  private drift?: Mesh;
  private rain: Mesh;
  private relic: Mesh;
  private orbs: Mesh[] = [];
  private orbsUsed = 0;
  private captures: CaptureScene[] = [];
  private evolutions: EvolveScene[] = [];
  private fading: { actor: Actor; t: number }[] = [];
  private species = new Map<number, number>();
  private lastEvent = -1;
  private clock = 0;
  private titleTime = 0;
  private titleMode = false;
  private focus = new Vector3(-3, 0, 26);
  private inspectionZoom = 1;
  private loadVersion = 0;
  private quality: Quality = "high";
  private shake = 0;
  private debug?: { on: boolean; meshes: Map<number, Mesh[]> };
  private draws = 0;
  /** Câmera de vistoria (somente DEV): percorre o mapa sem mover a simulação. */
  inspectAt?: { x: number; z: number; zoom: number };

  constructor(readonly canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
    this.scene = new Scene(this.engine);
    this.scene.useRightHandedSystem = true;
    this.scene.clearColor = new Color4(0.12, 0.17, 0.16, 1);
    this.scene.skipPointerMovePicking = true;
    this.camera = new ArcRotateCamera("follow", Math.PI / 2, CAMERA_BETA, 60, this.focus.clone(), this.scene);
    this.camera.minZ = 0.1;
    this.camera.maxZ = 160;
    this.camera.mode = 1;
    const hemi = new HemisphericLight("sky", new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.75;
    const sun = new DirectionalLight("sun", SUN.scale(-1), this.scene);
    sun.intensity = 0.75;
    this.actors = new SpriteActors(this.scene);
    this.fx = new FxBatch(this.scene);
    this.combat = new CombatFx(this.fx, (p) => this.ground(p));
    this.shadows = this.contactShadow();
    this.shadows.setEnabled(false);
    this.rain = this.drifting("rain", 260, [0.75, 0.87, 0.95, 0.42], 2, [0.012, 0.42], [1.2, -15, 0.5, 0]);
    this.rain.setEnabled(false);
    this.relic = this.gem("relic", 0.42, "#ffc75a", 1.45);
    this.relic.setEnabled(false);
    this.orb(0, -50, 0, 0, 0);
    this.orbsUsed = 0;
    this.resize();
  }

  // -- mundo ---------------------------------------------------------------
  private ground(p: Point) {
    return this.world ? groundAt(this.world, p) : 0;
  }
  setQuality(q: Quality) {
    this.quality = q;
    const dpr = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
    this.engine.setHardwareScalingLevel(q === "low" ? 1.5 : q === "medium" ? 1 : 1 / Math.min(2, Math.max(1, dpr)));
    this.resize();
  }
  /** Troca o cenário inteiro; recursos do anterior são liberados antes de o novo aparecer. */
  async load(region = "forest", world?: GroundWorld, species: number[] = []) {
    const version = ++this.loadVersion;
    const [container] = await Promise.all([
      SceneLoader.LoadAssetContainerAsync("/world/", region + ".glb", this.scene),
      this.actors.preload(species),
      this.warmUp(),
      this.loadTemplates(),
    ]);
    if (version !== this.loadVersion) return container.dispose();
    this.unload();
    this.world = world;
    this.container = container;
    container.addAllToScene();
    const biome = world?.biome || "forest",
      mood = moods[biome] || moods.forest;
    const bounds = world?.terrain ? world.bounds : [-900, 900, -900, 900];
    const edge = new Vector4(bounds[0], bounds[1], bounds[2], bounds[3]);
    const dress = (name: string, create: () => ShaderMaterial) => {
      const mesh = this.scene.getMeshByName(name) as Mesh | null;
      if (!mesh) return;
      const original = mesh.material as { albedoTexture?: BaseTexture } | null,
        m = create();
      if (original?.albedoTexture) m.setTexture("map", original.albedoTexture);
      m.setVector4("bounds", edge);
      m.setFloat("wind", 1);
      m.setVector3("sun", SUN);
      mesh.material = m;
      mesh.hasVertexAlpha = false;
      mesh.isPickable = false;
      mesh.alwaysSelectAsActiveMesh = true;
      mesh.freezeWorldMatrix();
      this.surfaces.push(m);
      return m;
    };
    dress("Environment_Ground", () => groundMaterial(this.scene));
    this.props = dress("Environment_Props", () => propsMaterial(this.scene));
    const liquid = dress("Environment_Water", () => liquidMaterial(this.scene, world?.liquid === "lava"));
    liquid?.setColor3("shallow", Color3.FromHexString(mood.shallow));
    liquid?.setColor3("deep", Color3.FromHexString(mood.deep));
    if (mood.drift && world?.terrain) {
      const d = mood.drift;
      this.drift = this.drifting("drift", d.count, d.color, d.shape, d.size, d.motion);
    }
    this.placePois(world);
    this.canvas.dataset.worldReady = region;
  }
  /** Compila esfera, relíquia e sombras durante o carregamento: a primeira captura não pode sair sem a esfera. */
  private async warmUp() {
    if (!this.shadowMatrices.length) this.shadows.thinInstanceSetBuffer("matrix", new Float32Array(Matrix.Identity().toArray()), 16, false);
    const meshes = [this.shadows, this.relic, ...this.orbs, ...this.orbs.flatMap((o) => o.getChildMeshes() as Mesh[])];
    await Promise.all(meshes.map((m) => m.material?.forceCompilationAsync(m, { useInstances: m === this.shadows })));
  }
  private unload() {
    this.drift?.material?.dispose();
    this.drift?.dispose();
    this.drift = undefined;
    for (const m of this.surfaces) m.dispose();
    this.surfaces = [];
    this.props = undefined;
    this.container?.dispose();
    this.container = undefined;
    this.reset();
  }
  private reset() {
    this.actors.clear();
    this.fx.clear();
    this.captures = [];
    this.evolutions = [];
    this.fading = [];
    this.species.clear();
    this.lastEvent = -1;
    for (const m of this.debug?.meshes.values() || []) m.forEach((v) => v.dispose());
    this.debug?.meshes.clear();
  }

  // -- malhas próprias -------------------------------------------------------
  private drifting(name: string, count: number, color: [number, number, number, number], shape: number, size: [number, number], motion: [number, number, number, number]) {
    const mesh = new Mesh(name, this.scene),
      data = new VertexData(),
      pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i < count; i++) {
      const h = (k: number) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
      const p = [h(1) * 44, h(2) * 9, h(3) * 46];
      for (const c of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        pos.push(...p);
        uv.push(...c);
      }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    data.positions = pos;
    data.uvs = uv;
    data.indices = idx;
    data.applyToMesh(mesh);
    const m = driftMaterial(this.scene, name);
    m.setVector4("color", new Vector4(...color));
    m.setFloat("shape", shape);
    m.setVector2("size", new Vector2(...size));
    m.setVector4("motion", new Vector4(...motion));
    mesh.material = m;
    mesh.alwaysSelectAsActiveMesh = true;
    mesh.isPickable = false;
    return mesh;
  }
  private contactShadow() {
    const m = MeshBuilder.CreateDisc("contact", { radius: 1, tessellation: 20 }, this.scene);
    const mat = new StandardMaterial("contact", this.scene);
    mat.disableLighting = true;
    mat.emissiveColor = new Color3(0.09, 0.11, 0.17);
    mat.alpha = 0.42;
    mat.backFaceCulling = false;
    mat.disableDepthWrite = true;
    mat.zOffset = -6;
    m.material = mat;
    m.isPickable = false;
    m.rotationQuaternion = Quaternion.Identity();
    return m;
  }
  /** Gema lapidada usada na relíquia do contrato e no núcleo da esfera de campo. */
  private gem(name: string, size: number, color: string, stretch: number) {
    const m = MeshBuilder.CreatePolyhedron(name, { type: 1, size }, this.scene);
    const mat = new StandardMaterial(name, this.scene);
    mat.diffuseColor = Color3.FromHexString(color);
    mat.emissiveColor = Color3.FromHexString(color).scale(0.42);
    mat.specularColor = new Color3(0.5, 0.45, 0.3);
    m.material = mat;
    m.scaling.y = stretch;
    m.isPickable = false;
    return m;
  }
  private orb = (x: number, y: number, z: number, scale: number, tilt: number) => {
    let m = this.orbs[this.orbsUsed];
    if (!m) {
      m = this.gem("field-orb", 0.2, "#ffb545", 1);
      const ring = MeshBuilder.CreateTorus("orb-ring", { diameter: 0.56, thickness: 0.09, tessellation: 18 }, this.scene);
      const brass = new StandardMaterial("orb-ring", this.scene);
      brass.diffuseColor = new Color3(0.36, 0.52, 0.5);
      brass.emissiveColor = new Color3(0.16, 0.24, 0.23);
      ring.material = brass;
      ring.parent = m;
      ring.rotation.x = 0.5;
      this.orbs.push(m);
    }
    this.orbsUsed++;
    m.setEnabled(scale > 0.02);
    m.position.set(x, y, z);
    m.scaling.setAll(scale * 1.6);
    m.rotation.set(0.3, 0.6, tilt);
    this.fx.draw(x, y, z, 0.8 * scale, 0.8 * scale, Shape.glow, [1, 0.8, 0.4], 0.22, { add: 1 });
  };

  // -- câmera ----------------------------------------------------------------
  resize() {
    this.engine.resize();
    const ratio = this.engine.getRenderWidth() / Math.max(1, this.engine.getRenderHeight());
    const h = this.titleMode ? 7.4 : VIEW / this.inspectionZoom;
    this.camera.orthoTop = h;
    this.camera.orthoBottom = -h;
    this.camera.orthoLeft = -h * ratio;
    this.camera.orthoRight = h * ratio;
  }
  inspectionCamera(angle = 0, zoom = 1) {
    this.inspectionZoom = zoom;
    this.camera.alpha = Math.PI / 2 + (angle * Math.PI) / 180;
    this.resize();
  }
  private frameCamera(target: Vector3, dt: number, reduced: boolean) {
    const far = Vector3.DistanceSquared(this.focus, target) > 400;
    Vector3.LerpToRef(this.focus, target, reduced || far ? 1 : 1 - Math.exp(-dt * 7), this.focus);
    this.camera.target.copyFrom(this.focus);
    this.shake = Math.max(0, this.shake - dt * 3.2);
    if (this.shake > 0 && !reduced) {
      const s = this.shake * this.shake * 0.22;
      this.camera.target.x += Math.sin(this.clock * 71) * s;
      this.camera.target.z += Math.cos(this.clock * 83) * s;
    }
  }

  // -- quadro ----------------------------------------------------------------
  update(r: Run | null, dt: number, options: ViewOptions = {}) {
    const { reduced = false, title = false, remote = false } = options;
    if (title !== this.titleMode) {
      this.titleMode = title;
      this.camera.alpha = Math.PI / 2 + (title ? 0.3 : 0);
      this.camera.beta = title ? 1.13 : CAMERA_BETA;
      this.resize();
    }
    if (!reduced) this.clock += dt;
    if (title && !reduced) {
      this.titleTime += dt;
      this.camera.alpha = Math.PI / 2 + 0.3 + Math.sin(this.titleTime * 0.13) * 0.06;
    }
    const party = r?.actors.filter((a) => a.team === "party") || [],
      active = party[r?.active || 0];
    const target = title
      ? new Vector3(-1.6 + Math.sin(this.titleTime * 0.2) * 0.6, 1.2, -13.6 + Math.cos(this.titleTime * 0.17) * 0.5)
      : active
        ? new Vector3(active.x, this.ground(active) * 0.8 + 0.4, active.z)
        : new Vector3(this.world?.terrain ? -1 : 0, 0.4, this.world?.terrain ? -13 : 0);
    if (this.inspectAt) {
      target.set(this.inspectAt.x, 0, this.inspectAt.z);
      if (this.inspectionZoom !== this.inspectAt.zoom) {
        this.inspectionZoom = this.inspectAt.zoom;
        this.resize();
      }
    }
    this.frameCamera(target, dt, reduced || !!this.inspectAt);
    this.camera.getViewMatrix(true);
    const up = this.camera.getDirection(Vector3.Up()),
      right = this.camera.getDirection(Vector3.Right()),
      toward = this.camera.position.subtract(this.camera.target).normalize();
    const env = r && !title ? environment(r) : { night: 0, rain: false };
    const wet = env.rain && this.world?.biome !== "caldera" ? 1 : 0;
    const tint = new Color3(1 - env.night * 0.42 - wet * 0.1, 1 - env.night * 0.34 - wet * 0.06, 1 - env.night * 0.08 - wet * 0.01);

    this.fx.begin();
    this.orbsUsed = 0;
    this.combat.reduced = reduced || this.quality === "low";
    if (r) this.drawRun(r, active, dt, { right, up, toward, tint, reduced, remote, title });
    else if (this.actors.visuals.size) this.reset();
    this.relic.setEnabled(!!r && !title && this.drawMarkers(r));
    this.fx.step(dt);
    this.fx.end();
    for (let i = this.orbsUsed; i < this.orbs.length; i++) this.orbs[i].setEnabled(false);
    this.applyUniforms(active, title, tint, env.night, right, up, toward, reduced);
    this.rain.setEnabled(!!wet && !reduced);
    this.drift?.setEnabled(this.quality !== "low" && !reduced && !wet);
    const counter = (this.engine as unknown as { _drawCalls: { current: number } })._drawCalls,
      before = counter.current;
    this.scene.render();
    this.draws = counter.current - before;
  }

  private applyUniforms(active: Actor | undefined, title: boolean, tint: Color3, night: number, right: Vector3, up: Vector3, toward: Vector3, reduced: boolean) {
    for (const m of this.surfaces) {
      m.setFloat("time", this.clock);
      m.setColor3("tint", tint);
    }
    const p = this.props;
    if (p) {
      p.setFloat("wind", reduced || this.quality === "low" ? 0 : 1);
      p.setFloat("night", night);
      p.setVector2("halfView", new Vector2(this.camera.orthoRight!, this.camera.orthoTop!));
      if (active && !title) {
        const v = this.actors.visuals.get(active.id)?.at || new Vector3(active.x, 0, active.z);
        const c = Vector3.TransformCoordinates(new Vector3(v.x, this.ground(active) + 0.9, v.z), this.camera.getViewMatrix().multiply(this.camera.getProjectionMatrix(true)));
        const edge = Vector3.TransformCoordinates(new Vector3(v.x, this.ground(active) + 0.9, v.z).addInPlace(toward.scale(0.7)), this.camera.getViewMatrix().multiply(this.camera.getProjectionMatrix()));
        p.setVector3("focus", new Vector3(c.x, c.y, edge.z));
      } else p.setVector3("focus", new Vector3(0, 0, 9));
    }
    this.fx.material.setVector3("right", right);
    this.fx.material.setVector3("up", up);
    this.fx.material.setVector3("toward", toward);
    this.fx.material.setFloat("time", this.clock);
    for (const m of [this.drift?.material, this.rain.material] as (ShaderMaterial | undefined)[]) {
      if (!m) continue;
      m.setVector3("right", right);
      m.setVector3("up", up);
      m.setVector3("center", this.focus);
      m.setFloat("time", this.clock);
    }
  }

  private consume(r: Run, title: boolean) {
    if (r.tick < this.lastEvent - 5) this.lastEvent = -1;
    let newest = Math.max(this.lastEvent, r.tick);
    if (title) {
      this.lastEvent = newest;
      return;
    }
    for (const e of r.events) {
      if (e.tick <= this.lastEvent) continue;
      newest = Math.max(newest, e.tick);
      this.react(e, r);
    }
    this.lastEvent = newest;
  }
  private react(e: Event, r: Run) {
    // Snapshots antigos (reconexão) não reencenam ações já passadas.
    if (r.tick - e.tick > 45) return;
    const source = e.from !== undefined ? this.actors.visuals.get(e.from) : undefined,
      target = e.to !== undefined ? this.actors.visuals.get(e.to) : undefined;
    if (e.kind === "windup" && source) source.castTick = e.tick;
    if (e.kind === "hit") {
      if (target && e.amount) target.hurt = 0.13;
      const down = r.actors.find((a) => a.id === e.to);
      if (down && down.hp <= 0 && !this.fading.some((f) => f.actor.id === down.id))
        this.fading.push({ actor: { ...down, state: "idle", windup: 0 }, t: 0 });
      const wild = r.actors.find((a) => a.id === e.from);
      if (wild?.team === "wild" && !wild.charge && source) source.strikeTick = e.tick;
      if (e.amount && e.from !== undefined && r.actors.some((a) => a.id === e.to && a.team === "party")) this.shake = Math.min(1, this.shake + 0.55);
    }
    if (e.kind === "gate" || (e.kind === "blast" && (e.amount || 0) > 1)) this.shake = Math.min(1, this.shake + 0.4);
    if (e.kind === "throw" && e.to !== undefined && e.at)
      this.captures.push({ tick: e.tick, target: e.to, species: e.amount || 0, from: e.toAt || e.at, at: e.at, stage: 0 });
    if (e.kind === "capture" || e.kind === "escape") for (const c of this.captures) if (c.target === e.to && c.success === undefined) c.success = e.kind === "capture";
    if (e.kind === "evolve" && e.from !== undefined)
      this.evolutions.push({ tick: e.tick, actor: e.from, from: this.species.get(e.from) || e.amount || 0, to: e.amount || 0, stage: 0 });
    const at = e.at || (e.kind === "objective" ? r.world.objective : e.kind === "extract" ? r.world.exit : r.actors.find((a) => a.id === (e.to ?? e.from)));
    this.combat.play(at ? { ...e, at: { x: at.x, z: at.z } } : e);
  }

  private drawRun(r: Run, active: Actor | undefined, dt: number, v: { right: Vector3; up: Vector3; toward: Vector3; tint: Color3; reduced: boolean; remote: boolean; title: boolean }) {
    this.consume(r, v.title);
    this.captures = this.captures.filter((c) => !c.done);
    this.evolutions = this.evolutions.filter((c) => !c.done);
    const looks = new Map<number, Look>();
    for (const c of this.captures) looks.set(c.target, drawCapture(c, r, this.fx, (p) => this.ground(p), this.orb));
    for (const c of this.evolutions) {
      const a = r.actors.find((x) => x.id === c.actor);
      if (a) looks.set(c.actor, drawEvolve(c, r.tick, a, this.fx, (p) => this.ground(p), v.reduced));
      else c.done = true;
    }
    const alive = new Set<number>();
    const place = (a: Actor, look?: Look) => {
      alive.add(a.id);
      const vis = this.actors.get(a),
        gap = Math.hypot(a.x - vis.at.x, a.z - vis.at.z);
      // Online chegam 10 snapshots por segundo: interpola na tela, nunca na regra.
      const k = v.remote && gap < 4 ? 1 - Math.exp(-dt * 14) : 1;
      vis.at.x += (a.x - vis.at.x) * k;
      vis.at.z += (a.z - vis.at.z) * k;
      vis.hurt = Math.max(0, vis.hurt - dt);
      vis.age += dt;
      const born = a.team === "wild" && vis.age < 0.35 && !look ? { dissolve: 1 - vis.age / 0.35 } : undefined;
      const gy = this.ground({ x: vis.at.x, z: vis.at.z });
      this.actors.draw(a, r.tick, gy, v.right, v.up, v.toward, v.tint, look || born);
      this.shadow(vis.contact, vis.at, gy, look?.hidden ? 0 : (look?.scale ?? 1) * (1 - (look?.dissolve || 0)));
      this.debugActor(a, vis.at, gy);
      return vis;
    };
    this.shadowMatrices.length = 0;
    for (const a of r.actors) {
      if (a.hp <= 0) continue;
      const look = looks.get(a.id),
        vis = place(a, look);
      if (!look) this.species.set(a.id, a.species);
      if (look && !this.evolutions.some((e) => e.actor === a.id)) continue;
      const p = { x: vis.at.x, z: vis.at.z },
        gy = vis.contact.point.y;
      if (v.title) continue;
      if (a.id === active?.id) {
        const inv = a.invulnerable > 0;
        this.fx.draw(p.x, gy + 0.04, p.z, 0.82, 0.82, Shape.active, inv ? [0.7, 0.93, 1] : [1, 0.86, 0.45], inv ? 1 : 0.8, { flat: true, rot: this.clock * 0.5 });
        if (inv) this.fx.draw(p.x, gy + 0.85, p.z, 1.05, 1.15, Shape.ring, [0.75, 0.94, 1], 0.55, { param: 0.06, add: 0.7 });
      }
      if (a.action?.skill) {
        // Preparação da técnica: a luz se junta até o tick do golpe.
        const left = Math.max(0, a.action.at - r.tick) / 14,
          c = rgb(elements[techniqueOf(a).type] || "#ffe2a8");
        this.fx.draw(p.x, gy + 0.85, p.z, 0.5 + left * 1.3, 0.5 + left * 1.3, Shape.ring, c, 0.9 - left * 0.5, { param: 0.1, add: 0.6 });
        this.fx.draw(p.x, gy + 0.85, p.z, 0.9, 0.9, Shape.glow, c, 0.6 * (1 - left), { add: 1 });
      }
      for (const e of a.effects || []) this.combat.status(p, e.id, this.clock, a.id);
      if (a.windup > 0) {
        // Alcance e tempo vêm do núcleo: o disco enche exatamente até o golpe.
        const { kind, dir, reach, full } = a.attack || { kind: "slam", dir: a.facing, reach: 2.1, full: 0.65 },
          filled = 1 - a.windup / full;
        if (kind === "fan") {
          for (const turn of FAN)
            for (let d = 1.1, i = 0; d <= reach; d += 1, i++) {
              const c = Math.cos(turn), s = Math.sin(turn), at = { x: p.x + (dir.x * c - dir.z * s) * d, z: p.z + (dir.x * s + dir.z * c) * d };
              this.fx.draw(at.x, this.ground(at) + 0.04, at.z, 0.42, 0.42, Shape.telegraph, [1, 0.33, 0.20], 0.95, { flat: true, param: Math.max(0, Math.min(1, filled * 1.6 - i * 0.07)) });
            }
        } else if (kind === "slam") this.fx.draw(p.x, gy + 0.03, p.z, reach, reach, Shape.telegraph, [1, 0.33, 0.20], 1, { flat: true, param: filled });
        else
          // Tiro e investida mostram o caminho; os discos acendem um a um até a saída.
          for (let d = 0.9, i = 0; d <= reach + 0.01; d += 0.85, i++) {
            const at = { x: p.x + dir.x * d, z: p.z + dir.z * d },
              size = kind === "charge" ? (a.boss ? 0.95 : 0.7) : 0.42;
            this.fx.draw(at.x, this.ground(at) + 0.04, at.z, size, size, Shape.telegraph, [1, 0.33, 0.20], 0.95, { flat: true, param: Math.max(0, Math.min(1, filled * 1.6 - i * 0.07)) });
          }
      }
      if (a.team === "wild" && (a.hp < a.maxHp || (active && Math.hypot(a.x - active.x, a.z - active.z) < 6)) && !a.boss) {
        const ready = !captureBlocker(a);
        const h = gy + 2.05;
        this.fx.draw(p.x, h, p.z, 0.62, 0.085, Shape.bar, ready ? [0.98, 0.78, 0.34] : [0.90, 0.38, 0.32], 1, { param: a.hp / a.maxHp, mark: a.capturable === false ? 0 : 1 });
        if (ready) this.fx.draw(p.x, h + 0.3, p.z, 0.15, 0.15, Shape.star, [1, 0.85, 0.42], 1);
      }
    }
    for (const b of r.blasts || []) this.fx.draw(b.x, this.ground(b) + 0.04, b.z, b.r, b.r, Shape.telegraph, [1, 0.33, 0.20], 1, { flat: true, param: Math.min(1, (r.tick - b.start) / (b.at - b.start)) });
    if (r.tick !== this.shotTick) [this.shotTick, this.shotAge] = [r.tick, 0];
    else this.shotAge += dt;
    // Entre snapshots online o projétil segue a própria velocidade; o acerto continua sendo do servidor.
    const ahead = v.remote ? Math.min(0.12, this.shotAge) : 0;
    for (const s of r.shots || []) this.combat.shot({ ...s, x: s.x + s.dir.x * s.speed * ahead, z: s.z + s.dir.z * s.speed * ahead }, this.clock);
    for (const c of this.captures) {
      // Sucesso: a criatura já saiu da simulação ativa, mas a cena ainda a recolhe.
      const ghost = r.actors.find((a) => a.id === c.target);
      if (c.success && ghost && !alive.has(c.target))
        place({ ...ghost, x: c.at.x, z: c.at.z, state: "idle", windup: 0 }, looks.get(c.target));
    }
    for (const f of this.fading) {
      f.t += dt;
      if (f.t < 0.45) place(f.actor, { dissolve: f.t / 0.45, flash: [1, 0.95, 0.85, 0.5], lift: -f.t * 0.3 });
    }
    this.fading = this.fading.filter((f) => f.t < 0.45);
    for (const id of [...this.actors.visuals.keys()]) if (!alive.has(id)) this.actors.remove(id);
    this.shadows.setEnabled(this.shadowMatrices.length > 0);
    if (this.shadowMatrices.length) {
      const data = new Float32Array(this.shadowMatrices.length * 16);
      this.shadowMatrices.forEach((m, i) => m.copyToArray(data, i * 16));
      this.shadows.thinInstanceSetBuffer("matrix", data, 16, false);
    }
  }
  private shadowMatrices: Matrix[] = [];
  /** Sombra de contato inclinada pela encosta ou pelo tabuleiro sob os pés. */
  private shadow(c: { width: number; height: number }, at: Vector3, y: number, scale: number) {
    if (scale <= 0.05) return;
    const e = 0.35,
      sx = (this.ground({ x: at.x + e, z: at.z }) - this.ground({ x: at.x - e, z: at.z })) / (2 * e),
      sz = (this.ground({ x: at.x, z: at.z + e }) - this.ground({ x: at.x, z: at.z - e })) / (2 * e);
    const limit = (n: number) => Math.max(-0.7, Math.min(0.7, n));
    const q = Quaternion.RotationAxis(Vector3.Forward(true), Math.atan(limit(sx)))
      .multiply(Quaternion.RotationAxis(Vector3.Right(), Math.PI / 2 - Math.atan(limit(sz))));
    this.shadowMatrices.push(Matrix.Compose(new Vector3((c.width / 2) * 0.8 * scale, c.height * 0.72 * scale, 1), q, new Vector3(at.x, y + 0.03, at.z)));
  }

  /** Objetivo, extração e itens: sempre o estado verdadeiro da expedição. */
  private drawMarkers(r: Run): boolean {
    const w = r.world,
      ready = r.contract === "research" ? r.progress >= 1 : r.defeated >= 5,
      expedition = !r.mode || r.mode === "expedition";
    const e = w.exit,
      ey = this.ground(e) + 0.05;
    const on = expedition && ready;
    const pulse = 0.75 + Math.sin(this.clock * 3) * 0.25;
    const color: RGB = on ? [1, 0.86, 0.42] : [0.62, 0.70, 0.66];
    if (expedition) {
      this.fx.draw(e.x, ey, e.z, 2.15, 2.15, Shape.circle, color, on ? 1 : 0.4, { flat: true, param: on ? 1 + (r.phase === "extracting" ? 1.5 : 0) : 0, add: on ? 0.4 : 0 });
      if (on) this.fx.draw(e.x, ey + 1.5, e.z, 2.1, 1.7, Shape.column, color, 0.34 + 0.16 * pulse, { add: 0.9 });
    }
    for (const d of r.drops || []) {
      const y = this.ground(d),
        bob = Math.sin(this.clock * 3 + d.id) * 0.08;
      const tier = item(d.itemId)?.tier || "common",
        c = rgb(tiers[tier].color),
        rare = tier !== "common" && tier !== "uncommon";
      // Feixe só para o que é raro de verdade: a cor vem do item já sorteado pelo núcleo.
      if (rare) this.fx.draw(d.x, y + 1.1, d.z, 0.35, 1.2, Shape.column, c, 0.5, { add: 0.8 });
      this.fx.draw(d.x, y + 0.04, d.z, 0.5, 0.5, Shape.ring, c, 0.8, { flat: true, param: 0.1 });
      this.fx.draw(d.x, y + 0.5 + bob, d.z, 0.55, 0.55, Shape.glow, c, 0.6, { add: 1 });
      this.fx.draw(d.x, y + 0.5 + bob, d.z, 0.24, 0.24, Shape.star, c, 1, { rot: this.clock });
    }
    this.drawPois(r);
    if (!expedition || r.contract !== "research") return false;
    const o = w.objective,
      oy = this.ground(o),
      done = r.progress >= 1;
    this.relic.position.set(o.x, oy + 1.05 + Math.sin(this.clock * 1.6) * 0.1, o.z);
    this.relic.rotation.y = this.clock * 0.7;
    const m = this.relic.material as StandardMaterial;
    m.diffuseColor.set(done ? 0.42 : 1, done ? 0.86 : 0.76, done ? 0.76 : 0.34);
    m.emissiveColor.copyFrom(m.diffuseColor).scaleInPlace(done ? 0.2 : 0.24 + pulse * 0.1);
    this.fx.draw(o.x, oy + 1.05, o.z, 1.15, 1.15, Shape.glow, done ? [0.5, 1, 0.85] : [1, 0.78, 0.36], done ? 0.2 : 0.16 + 0.16 * pulse, { add: 1 });
    if (!done) this.fx.draw(o.x, oy + 2.55 + Math.sin(this.clock * 4) * 0.1, o.z, 0.24, 0.24, Shape.pointer, [1, 0.84, 0.42], 1);
    return true;
  }

  /** Pontos do mundo trocam de malha quando a simulação os registra como usados. */
  private drawPois(r: Run) {
    const v = r.venture,
      stages = ventureOf(r)?.stages || [];
    for (const p of this.poiMeshes) {
      const { id, kind } = p.poi,
        device = DEVICES.includes(kind),
        used = kind === "lever" ? !!v?.tide : !!r.opened?.includes(id) || (device && !!v && (v.lit.includes(id) || v.read.includes(id) || stages.slice(0, v.stage).some((s) => s.targets?.includes(id)))),
        // Fora do quadro não custa nada: a câmera mostra bem menos que isto.
        near = Math.hypot(p.poi.x - this.focus.x, p.poi.z - this.focus.z) < 24;
      p.ready?.setEnabled(near && !used);
      p.used?.setEnabled(near && used);
      if (kind === "dial" && v?.turn) for (const m of [p.ready, p.used]) if (m) m.rotation.y += Math.atan2(Math.sin((v.turn[id] * Math.PI) / 2 - m.rotation.y), Math.cos((v.turn[id] * Math.PI) / 2 - m.rotation.y)) * 0.18;
      if (kind === "fishing" && p.ready) {
        // A boia balança; quando fisga, afunda.
        const biting = Object.values(r.lines || {}).some((l) => l.poi === id && r.tick >= l.bite),
          cast = Object.values(r.lines || {}).some((l) => l.poi === id),
          at = p.at!;
        p.ready.setEnabled(near && cast);
        p.ready.position.y = -0.36 + (biting ? -0.16 + Math.sin(this.clock * 26) * 0.05 : Math.sin(this.clock * 2.2) * 0.04);
        if (near && !used) this.fx.draw(at.x, -0.28, at.z, 0.5 + ((this.clock * 0.5) % 1) * (biting ? 0.9 : 0.5), 0.5 + ((this.clock * 0.5) % 1) * (biting ? 0.9 : 0.5), Shape.ring, biting ? [1, 0.86, 0.4] : [0.85, 0.96, 1], (1 - ((this.clock * 0.5) % 1)) * (biting ? 1 : 0.6), { flat: true, param: 0.08 });
      }
      if (!near || (used && kind !== "lever") || (r.coop && !p.ready && kind !== "door" && kind !== "dock") || (device && !v)) continue;
      const wanted = !device || kind === "lever" || !!stages[v!.stage]?.targets?.includes(id);
      if (!wanted) continue;
      const y = this.ground(p.poi),
        pulse = 0.6 + Math.sin(this.clock * 2.4 + p.poi.x) * 0.4,
        c: RGB = kind === "cache" ? [1, 0.82, 0.42] : kind === "sample" || kind === "berry" || kind === "herb" ? [0.62, 1, 0.8] : kind === "ore" ? [1, 0.86, 0.6] : [0.62, 0.92, 0.95];
      // Coletas pequenas só mostram a estrela; o anel fica para o que muda a expedição.
      const minor = kind === "berry" || kind === "herb" || kind === "ore" || kind === "fishing";
      if (!minor) this.fx.draw(p.poi.x, y + 0.05, p.poi.z, 0.95, 0.95, Shape.ring, c, 0.3 + 0.4 * pulse, { flat: true, param: 0.07 });
      const lift = device ? 2.35 : p.ready ? 1.35 : 1.7;
      this.fx.draw(p.poi.x, y + lift + pulse * 0.12, p.poi.z, minor ? 0.12 : 0.17, minor ? 0.12 : 0.17, p.ready ? Shape.star : Shape.pointer, c, 1, { add: 0.3 });
    }
    for (const g of this.gates) {
      const gate = r.world.gates?.find((x) => x.id === g.id),
        open = !gate || !gateShut(r, gate);
      g.sunk = Math.min(1, Math.max(0, g.sunk + (open ? 0.03 : gate?.tide === undefined ? -1 : -0.05)));
      g.mesh.position.y = this.ground(g.mesh.position) - g.sunk * 2.7;
      g.mesh.setEnabled(g.sunk < 1);
    }
    // Vento: riscos claros na direção da rajada; parados, só o contorno da faixa.
    for (const w of r.world.winds || []) {
      if (Math.hypot(w.x - this.focus.x, w.z - this.focus.z) > 26) continue;
      const on = gusting(r, w),
        len = Math.hypot(w.dx, w.dz),
        ux = w.dx / len,
        uz = w.dz / len,
        n = Math.min(26, Math.round((w.w * w.d) / 2.2));
      for (let i = 0; i < n; i++) {
        const h = (k: number) => Math.abs(Math.sin(i * 91.7 + k * 47.3) * 9371.13) % 1,
          t = (h(3) + this.clock * (on ? 1.5 : 0.12)) % 1,
          x = w.x + (Math.abs(ux) > 0.5 ? (t - 0.5) * w.w * Math.sign(ux) : (h(1) - 0.5) * w.w),
          z = w.z + (Math.abs(uz) > 0.5 ? (t - 0.5) * w.d * Math.sign(uz) : (h(2) - 0.5) * w.d);
        this.fx.draw(x, this.ground({ x, z }) + 0.25 + h(4) * 1.1, z, Math.abs(ux) > 0.5 ? (on ? 0.7 : 0.12) : 0.05, Math.abs(uz) > 0.5 ? (on ? 0.5 : 0.1) : 0.05, Shape.glow, [0.92, 0.98, 1], (on ? 0.85 : 0.3) * Math.sin(t * Math.PI), { add: 0.4 });
      }
    }
    // Capim agitado: aviso discreto antes de alguém saltar.
    for (const p of r.rustles || []) {
      const y = this.ground(p);
      for (let i = 0; i < 5; i++) this.fx.draw(p.x + Math.sin(this.clock * 17 + i * 2.1) * 0.5, y + 0.45 + (i % 3) * 0.2, p.z + Math.cos(this.clock * 13 + i) * 0.35, 0.16, 0.16, Shape.leaf, [0.66, 0.86, 0.4], 0.95, { rot: this.clock * 9 + i });
    }
  }
  private placePois(world?: GroundWorld) {
    for (const p of this.poiMeshes) [p.ready, p.used].forEach((m) => m?.dispose());
    this.poiMeshes = [];
    for (const g of this.gates) g.mesh.dispose();
    this.gates = [];
    const build = (name: string, x: number, z: number, scale: number) => {
      const m = this.templates.get(name)?.clone(name + x + z, null) || undefined;
      if (!m) return undefined;
      m.material = this.props || null;
      m.position.set(x, this.ground({ x, z }) + 0.02, z);
      m.scaling.setAll(scale);
      m.rotationQuaternion = null;
      m.alwaysSelectAsActiveMesh = true;
      m.isPickable = false;
      m.setEnabled(false);
      return m;
    };
    for (const g of (world as Partial<World> | undefined)?.gates || []) {
      const mesh = build(g.tide === undefined ? "Gate_Closed" : "Flood_Closed", g.x, g.z, 1);
      if (mesh && g.axis) mesh.rotation.y = Math.PI / 2;
      if (mesh) this.gates.push({ id: g.id, mesh, sunk: 0 });
    }
    const biome = world?.biome === "coast" || world?.biome === "caldera" || world?.biome === "observatory" ? world.biome : "forest";
    for (const poi of (world as { pois?: Poi[] } | undefined)?.pois || []) {
      const pair: Partial<Record<Poi["kind"], string>> = { berry: "Berry", herb: "Herb", ore: "Ore", sign: "Sign", lantern: "Lantern", crystal: "Crystal", lever: "Lever", dial: "Dial", valve: "Valve" },
        at = poi.at || poi,
        names = poi.kind === "cache" ? ["Cache_Closed", "Cache_Open"] : poi.kind === "sample" ? [`Sample_${biome}_Ready`, `Sample_${biome}_Picked`] : poi.kind === "fishing" ? ["Buoy_Ready"] : pair[poi.kind] ? [`${pair[poi.kind]}_Ready`, `${pair[poi.kind]}_Used`] : [];
      const [ready, used] = names.map((n) => {
        const m = build(n, at.x, at.z, poi.kind === "cache" ? 1.15 : poi.kind === "sample" ? 1.3 : poi.kind === "ore" ? 0.95 : 1);
        if (m) m.rotation.y = poi.kind === "cache" ? 0.35 : poi.kind === "sample" || poi.kind === "herb" || poi.kind === "ore" ? poi.x : 0;
        return m;
      });
      this.poiMeshes.push({ poi, at, ready, used });
    }
  }
  private async loadTemplates() {
    if (this.templates.size) return;
    const c = await SceneLoader.LoadAssetContainerAsync("/world/", "interactives.glb", this.scene);
    for (const m of c.meshes) if (m.getTotalVertices()) {
      const mesh = m as Mesh;
      mesh.setParent(null);
      mesh.hasVertexAlpha = false;
      this.templates.set(m.name, mesh);
    }
  }
  private shotTick = -1;
  private shotAge = 0;
  private templates = new Map<string, Mesh>();
  private poiMeshes: { poi: Poi; at?: Point; ready?: Mesh; used?: Mesh }[] = [];
  private gates: { id: string; mesh: Mesh; sunk: number }[] = [];

  // -- inspeção --------------------------------------------------------------
  groundDebug(enabled: boolean) {
    this.debug ??= { on: false, meshes: new Map() };
    this.debug.on = enabled;
    if (!enabled) {
      for (const m of this.debug.meshes.values()) m.forEach((v) => v.dispose());
      this.debug.meshes.clear();
    }
  }
  private debugActor(a: Actor, at: Vector3, y: number) {
    if (!this.debug?.on) return;
    let set = this.debug.meshes.get(a.id);
    if (!set) {
      const flat = (name: string, color: string, wire: boolean) => {
        const m = new StandardMaterial(name, this.scene);
        m.disableLighting = true;
        m.emissiveColor = Color3.FromHexString(color);
        m.wireframe = wire;
        return m;
      };
      const volume = MeshBuilder.CreateCylinder("collision-debug", { diameter: 0.9, height: 1.2, tessellation: 16 }, this.scene);
      volume.material = flat("collision-debug", "#f5ca66", true);
      const point = MeshBuilder.CreateSphere("anchor-debug", { diameter: 0.14, segments: 5 }, this.scene);
      point.material = flat("anchor-debug", "#ffffff", false);
      set = [volume, point];
      this.debug.meshes.set(a.id, set);
    }
    set[0].position.set(at.x, y + 0.6, at.z);
    set[1].position.set(at.x, y + 0.05, at.z);
  }
  private toScreen(p: Vector3) {
    const v = Vector3.Project(p, Matrix.Identity(), this.scene.getTransformMatrix(), this.camera.viewport.toGlobal(this.engine.getRenderWidth(), this.engine.getRenderHeight()));
    const r = this.canvas.getBoundingClientRect();
    return { x: r.left + (v.x * r.width) / this.engine.getRenderWidth(), y: r.top + (v.y * r.height) / this.engine.getRenderHeight() };
  }
  /** Ponto do chão (ou `lift` metros acima dele) em pixels da página. */
  project(x: number, z: number, lift = 0) {
    return this.toScreen(new Vector3(x, this.ground({ x, z }) + lift, z));
  }
  grounding() {
    const up = this.camera.getDirection(Vector3.Up()),
      right = this.camera.getDirection(Vector3.Right()),
      toward = this.camera.position.subtract(this.camera.target).normalize();
    return [...this.actors.visuals.entries()].map(([id, v]) => {
      const c = v.contact;
      const foot = v.plane.position.subtract(right.scale(c.right)).subtract(up.scale(c.up)).subtract(toward.scale(0.62));
      const a = this.toScreen(foot),
        b = this.toScreen(c.point);
      return { id, dir: c.dir, frame: c.frame, supportY: c.point.y, worldError: Vector3.Distance(foot, c.point), pixelError: Math.hypot(a.x - b.x, a.y - b.y) };
    });
  }
  stats() {
    return {
      drawCalls: this.draws, activeMeshes: this.scene.getActiveMeshes().length, triangles: Math.round(this.scene.getActiveIndices() / 3),
      textures: this.scene.textures.length, materials: this.scene.materials.length, meshes: this.scene.meshes.length, particles: this.fx.active,
    };
  }
  /** Mira: raio da câmera contra o plano na altura de apoio, refinado pelo relevo. */
  aim(clientX: number, clientY: number): Point | null {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width) return null;
    const ray = this.scene.createPickingRay(clientX - rect.left, clientY - rect.top, Matrix.Identity(), this.camera);
    if (ray.direction.y > -0.01) return null;
    let y = this.focus.y;
    let p = { x: 0, z: 0 };
    for (let i = 0; i < 3; i++) {
      const t = (y - ray.origin.y) / ray.direction.y;
      p = { x: ray.origin.x + ray.direction.x * t, z: ray.origin.z + ray.direction.z * t };
      y = this.ground(p);
    }
    return Number.isFinite(p.x + p.z) ? p : null;
  }
  dispose() {
    this.loadVersion++;
    this.unload();
    this.actors.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}
