import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Matrix, Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader";
import type { AssetContainer } from "@babylonjs/core/assetContainer";
import "@babylonjs/loaders/glTF/2.0/glTFLoader";
import {
  environment,
  type Run,
  type Point,
  type Event,
} from "../../game-core/src/index";
import {
  supportAt,
  supportSlopeAt,
  spriteCenterOffset,
  type SpriteAnchor,
} from "../../game-core/src/grounding";
import sprites from "../../game-content/data/sprites.json";
import { elements } from "../../game-content/src/index";
type Anim = {
  file: string;
  width: number;
  height: number;
  frames: number;
  durations: number[];
  visibleHeight: number;
  anchors: SpriteAnchor[][];
};
type Visual = {
  plane: Mesh;
  shadow: Mesh;
  mat: StandardMaterial;
  texture: Texture;
  key: string;
  textures: Map<string, Texture>;
  slope?: number;
  debug?: { ring: Mesh; volume: Mesh; point: Mesh };
  contact?: {
    point: Vector3;
    right: number;
    up: number;
    dir: number;
    frame: number;
  };
};
export class WorldRenderer {
  readonly engine: Engine;
  readonly scene: Scene;
  readonly camera: ArcRotateCamera;
  private actors = new Map<number, Visual>();
  private effects: { mesh: Mesh; life: number; max: number }[] = [];
  private water?: ShaderMaterial;
  private waterTime = 0;
  private worldContainer?: AssetContainer;
  private backdrop?: Mesh;
  private backdropMaterial?: StandardMaterial;
  private lastEvent = -1;
  private focus = new Vector3(-3, 0, 26);
  private materials = new Map<string, StandardMaterial>();
  private titleMode = false;
  private titleTime = 0;
  private inspectionZoom = 1;
  private fireflies: Mesh[] = [];
  private loadVersion = 0;
  private showGroundDebug = false;
  constructor(readonly canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      disableWebGL2Support: false,
    });
    this.scene = new Scene(this.engine);
    this.scene.useRightHandedSystem = true;
    this.scene.clearColor = new Color4(0.12, 0.22, 0.19, 1);
    this.camera = new ArcRotateCamera(
      "follow",
      Math.PI / 2,
      Math.PI / 3,
      29,
      this.focus.clone(),
      this.scene,
    );
    this.camera.minZ = 0.1;
    this.camera.mode = 1;
    this.resize();
    const hemi = new HemisphericLight("sky", new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 1.1;
    hemi.groundColor = new Color3(0.48, 0.56, 0.42);
    const sun = new DirectionalLight(
      "sun",
      new Vector3(-0.5, -1, 0.4),
      this.scene,
    );
    sun.intensity = 1.15;
    sun.diffuse = new Color3(1, 0.87, 0.66);
  }
  async load(region = "forest") {
    const version = ++this.loadVersion;
    const container = await SceneLoader.LoadAssetContainerAsync(
      "/world/",
      region + ".glb",
      this.scene,
    );
    if (version !== this.loadVersion) {
      container.dispose();
      return;
    }
    this.backdrop?.dispose();
    this.backdropMaterial?.dispose();
    this.water?.dispose();
    this.water = undefined;
    this.worldContainer?.dispose();
    this.worldContainer = container;
    container.addAllToScene();
    const ground = this.scene.getMeshByName("Environment_Meadow");
    if (ground?.material) {
      this.backdrop = MeshBuilder.CreateGround("distant-terrain", { width: 300, height: 300 }, this.scene);
      this.backdrop.position.y = -.12;
      this.backdrop.isPickable = false;
      this.backdropMaterial = ground.material.clone("distant-terrain-material") as StandardMaterial;
      this.backdrop.material = this.backdropMaterial;
    }
    this.canvas.dataset.worldReady = region;
    const surface = this.scene.getMeshByName("Environment_Lagoon");
    if (surface) {
      this.water = new ShaderMaterial(
        "water",
        this.scene,
        {
          vertexSource:
            "precision highp float;\nattribute vec3 position; uniform mat4 world; uniform mat4 worldViewProjection;\nvarying vec3 p; void main(){p=(world*vec4(position,1.0)).xyz;gl_Position=worldViewProjection*vec4(position,1.0);}",
          fragmentSource:
            "precision highp float;\nvarying vec3 p;uniform float time;\nvoid main(){float w=sin(p.z*5.0+sin(p.x*1.5+time)*1.7+time*1.3);\nfloat glint=smoothstep(0.91,1.0,w)*smoothstep(-0.1,0.6,sin(p.x*3.0-p.z+time*.5));\nvec3 c=mix(vec3(.055,.30,.34),vec3(.12,.43,.44),w*.5+.5);\ngl_FragColor=vec4(mix(c,vec3(.61,.79,.70),glint*.65),1.0);}",
        },
        {
          attributes: ["position"],
          uniforms: ["world", "worldViewProjection", "time"],
        },
      );
      surface.material = this.water;
    }
  }
  resize() {
    this.engine.resize();
    const ratio =
      this.engine.getRenderWidth() / Math.max(1, this.engine.getRenderHeight());
    const h = this.titleMode ? 8 : 10 / this.inspectionZoom;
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
  groundDebug(enabled: boolean) {
    this.showGroundDebug = enabled;
    if (!enabled)
      for (const v of this.actors.values())
        if (v.debug)
          for (const mesh of Object.values(v.debug)) mesh.setEnabled(false);
  }
  private updateGroundDebug(v: Visual, x: number, y: number, z: number) {
    if (!this.showGroundDebug) return;
    if (!v.debug) {
      const ring = MeshBuilder.CreateTorus(
        "support-debug",
        { diameter: 1.05, thickness: 0.025, tessellation: 24 },
        this.scene,
      );
      ring.material = this.material("support-debug", "#60f4d2");
      const volume = MeshBuilder.CreateCylinder(
        "collision-debug",
        { diameter: 0.9, height: 1.2, tessellation: 16 },
        this.scene,
      );
      const wire = this.material("collision-debug", "#f5ca66", 0.65);
      wire.wireframe = true;
      volume.material = wire;
      const point = MeshBuilder.CreateSphere(
        "anchor-debug",
        { diameter: 0.12, segments: 5 },
        this.scene,
      );
      point.material = this.material("anchor-debug", "#ffffff");
      v.debug = { ring, volume, point };
    }
    for (const mesh of Object.values(v.debug)) mesh.setEnabled(true);
    v.debug.ring.position.set(x, y + 0.025, z);
    v.debug.volume.position.set(x, y + 0.6, z);
    v.debug.point.position.set(x, y + 0.06, z);
  }
  private material(name: string, color: string, alpha = 1) {
    if (this.materials.has(name)) return this.materials.get(name)!;
    const m = new StandardMaterial(name, this.scene);
    m.disableLighting = true;
    m.emissiveColor = Color3.FromHexString(color);
    m.alpha = alpha;
    m.backFaceCulling = false;
    this.materials.set(name, m);
    return m;
  }
  private animation(id: number, species: number, state: string): Visual {
    const key = species + "-" + state;
    const set = (
      sprites.species as Record<string, { animations: Record<string, Anim> }>
    )[species]?.animations;
    const anim = set?.[state] || set?.Idle;
    if (!anim) throw new Error("Sprite ausente: " + species);
    let v = this.actors.get(id);
    if (v?.key === key) return v;
    if (!v) {
      const plane = MeshBuilder.CreatePlane(
        "actor-" + id,
        { width: 1, height: 1 },
        this.scene,
      );
      plane.billboardMode = Mesh.BILLBOARDMODE_ALL;
      const mat = new StandardMaterial("sprite-" + id, this.scene);
      mat.disableLighting = true;
      mat.backFaceCulling = false;
      mat.diffuseColor = Color3.Black();
      mat.emissiveColor = Color3.White();
      mat.useAlphaFromDiffuseTexture = true;
      plane.material = mat;
      const shadow = MeshBuilder.CreateDisc(
        "contact-" + id,
        { radius: 0.66, tessellation: 16 },
        this.scene,
      );
      shadow.rotation.x = Math.PI / 2;
      shadow.material = this.material("shadow", "#182d22", 0.45);
      v = {
        plane,
        shadow,
        mat,
        texture: null as unknown as Texture,
        key: "",
        textures: new Map<string, Texture>(),
      };
      this.actors.set(id, v);
    }
    let tex = v.textures.get(key);
    if (!tex) {
      tex = new Texture(
        "/sprites/" + anim.file,
        this.scene,
        false,
        true,
        Texture.NEAREST_SAMPLINGMODE,
      );
      tex.hasAlpha = true;
      tex.uScale = 1 / anim.frames;
      tex.vScale = 1 / 8;
      v.textures.set(key, tex);
    }
    v.texture = tex;
    v.mat.emissiveTexture = tex;
    v.mat.diffuseTexture = tex;
    v.mat.opacityTexture = tex;
    v.key = key;
    const pixel = 1.9 / set.Idle.visibleHeight;
    v.plane.scaling.set(anim.width * pixel, anim.height * pixel, 1);
    return v;
  }
  private disposeVisual(v: Visual) {
    if (v.debug) for (const mesh of Object.values(v.debug)) mesh.dispose();
    v.plane.dispose();
    v.shadow.dispose();
    v.mat.dispose();
    for (const t of v.textures.values()) t.dispose();
  }
  private effect(e: Event) {
    if (e.kind === "cast" && e.at && e.toAt) {
      const ball = MeshBuilder.CreateSphere(
        "projectile",
        { diameter: 0.36, segments: 6 },
        this.scene,
      );
      ball.position.set(e.at.x, 0.85, e.at.z);
      ball.material = this.material(
        "shot-" + (e.type || "normal"),
        elements[e.type || ""] || "#ffd27b",
      );
      ball.metadata = { from: e.at, to: e.toAt };
      this.effects.push({ mesh: ball, life: 0.24, max: 0.24 });
      return;
    }
    if (
      !e.at ||
      ![
        "hit",
        "cast",
        "warning",
        "capture",
        "escape",
        "dodge",
        "objective",
        "extract",
        "drop",
        "pickup",
      ].includes(e.kind)
    )
      return;
    if (this.effects.length >= 48) {
      const oldest = this.effects.shift();
      oldest?.mesh.dispose();
    }
    const color =
      e.kind === "capture" || e.kind === "pickup"
        ? "#73d486"
        : e.kind === "escape" || e.kind === "capture_reject"
          ? "#ff7b6b"
          : e.kind === "dodge"
            ? "#a8e0ff"
            : elements[e.type || ""] || "#ffce73";
    const ring = MeshBuilder.CreateTorus(
      "effect",
      {
        diameter: e.kind === "warning" ? 4 : e.kind === "dodge" ? 1.1 : 1.5,
        thickness: e.kind === "warning" ? 0.09 : 0.14,
        tessellation: 24,
      },
      this.scene,
    );
    ring.position.set(e.at.x, 0.12, e.at.z);
    ring.material = this.material("fx-" + color, color, 0.8);
    this.effects.push({
      mesh: ring,
      life: e.kind === "dodge" ? 0.28 : 0.5,
      max: e.kind === "dodge" ? 0.28 : 0.5,
    });
  }
  update(r: Run | null, dt: number, reduced = false, title = false) {
    if (title !== this.titleMode) {
      this.titleMode = title;
      this.camera.alpha = title ? 1.9 : Math.PI / 2;
      this.camera.beta = title ? 1.18 : Math.PI / 3;
      this.resize();
    }
    if (title && !reduced) this.titleTime += dt;
    if (title && !this.fireflies.length) {
      for (let i = 0; i < 16; i++) {
        const m = MeshBuilder.CreateSphere(
          "ambient-light",
          { diameter: 0.055, segments: 3 },
          this.scene,
        );
        m.material = this.material("ambient-light", "#e8ca73");
        this.fireflies.push(m);
      }
    }
    this.fireflies.forEach((m, i) => {
      m.setEnabled(title);
      if (title) {
        const a = i * 2.39996,
          t = this.titleTime * 0.55 + i;
        m.position.set(
          -2 + Math.cos(a) * (3 + (i % 4)) + Math.sin(t) * 0.45,
          0.35 + (i % 5) * 0.19 + Math.sin(t * 1.2) * 0.14,
          -14 + Math.sin(a) * (3 + (i % 4)),
        );
        m.scaling.setAll(0.7 + Math.sin(t * 1.7) * 0.25);
      }
    });
    if (!reduced) this.waterTime += dt;
    this.water?.setFloat("time", this.waterTime);
    const active = r?.actors.filter((a) => a.team === "party")[r.active];
    const target = title
      ? new Vector3(
          -2 + Math.sin(this.titleTime * 0.23) * 0.7,
          0,
          -16 + Math.cos(this.titleTime * 0.19) * 0.55,
        )
      : active
        ? new Vector3(active.x, 0, active.z)
        : new Vector3(2, 0, -17);
    if (title && !reduced)
      this.camera.alpha = 1.9 + Math.sin(this.titleTime * 0.16) * 0.045;
    Vector3.LerpToRef(
      this.focus,
      target,
      reduced ? 1 : Math.min(1, dt * 7),
      this.focus,
    );
    this.camera.target.copyFrom(this.focus);
    if (r) {
      const alive = new Set<number>();
      const castingIds = new Set(
        r.events
          .filter((e) => e.kind === "cast" && r.tick - e.tick < 18)
          .map((e) => e.from),
      );
      const up = this.camera.getDirection(Vector3.Up()),
        right = this.camera.getDirection(Vector3.Right());
      for (const a of r.actors) {
        if (a.hp <= 0) continue;
        alive.add(a.id);
        const casting = castingIds.has(a.id);
        const state = casting ? "Attack" : a.state === "move" ? "Walk" : "Idle";
        const v = this.animation(a.id, a.species, state);
        const set = (
          sprites.species as Record<
            string,
            { animations: Record<string, Anim> }
          >
        )[a.species].animations;
        const anim = set[state] || set.Idle;
        const pixel = 1.9 / set.Idle.visibleHeight;
        const dir =
          (Math.round((Math.atan2(a.facing.x, a.facing.z) * 4) / Math.PI) + 8) %
          8;
        const total = anim.durations.reduce((s, n) => s + n, 0);
        let elapsed = r.tick % total,
          frame = 0;
        while (
          frame < anim.durations.length - 1 &&
          elapsed >= anim.durations[frame]
        ) {
          elapsed -= anim.durations[frame];
          frame++;
        }
        const anchor = anim.anchors[dir][frame] || anim.anchors[dir][0];
        const offset = spriteCenterOffset(
            anim.width,
            anim.height,
            anchor,
            pixel,
          ),
          y = supportAt(a, r.world.surfaces);
        v.plane.position.set(
          a.x + right.x * offset.right + up.x * offset.up,
          y + right.y * offset.right + up.y * offset.up,
          a.z + right.z * offset.right + up.z * offset.up,
        );
        if (!v.contact)
          v.contact = {
            point: new Vector3(),
            right: 0,
            up: 0,
            dir: 0,
            frame: 0,
          };
        v.contact.point.set(a.x, y, a.z);
        v.contact.right = offset.right;
        v.contact.up = offset.up;
        v.contact.dir = dir;
        v.contact.frame = frame;
        v.shadow.position.set(a.x, y + 0.006, a.z);
        this.updateGroundDebug(v, a.x, y, a.z);
        const slope = supportSlopeAt(a, r.world.surfaces);
        if (v.slope !== slope) {
          v.shadow.rotationQuaternion = slope
            ? Quaternion.RotationAxis(
                new Vector3(0, 0, 1),
                Math.atan(slope),
              ).multiply(Quaternion.RotationAxis(Vector3.Right(), Math.PI / 2))
            : null;
          v.slope = slope;
        }
        v.shadow.scaling.set(
          (anchor.width * pixel) / 1.32,
          (anchor.height * pixel) / 1.32,
          1,
        );
        v.texture.uOffset = frame / anim.frames;
        v.texture.vOffset = 1 - (dir + 1) / 8;
      }
      for (const [id, v] of this.actors)
        if (!alive.has(id)) {
          this.disposeVisual(v);
          this.actors.delete(id);
        }
      if (r.tick < this.lastEvent) this.lastEvent = -1;
      for (const e of r.events) if (e.tick > this.lastEvent) this.effect(e);
      this.lastEvent = r.tick;
    } else {
      for (const v of this.actors.values()) {
        this.disposeVisual(v);
      }
      this.actors.clear();
      this.lastEvent = -1;
    }
    for (const f of this.effects) {
      f.life -= dt;
      if (f.mesh.metadata?.from) {
        const { from, to } = f.mesh.metadata,
          t = Math.min(1, 1 - f.life / f.max);
        f.mesh.position.set(
          from.x + (to.x - from.x) * t,
          0.85,
          from.z + (to.z - from.z) * t,
        );
      } else f.mesh.scaling.setAll(1 + (1 - f.life / f.max) * 1.4);
    }
    const sky = this.scene.getLightByName("sky");
    if (sky) sky.intensity = r ? 1.1 - environment(r).night * 0.48 : 1.1;
    for (const f of this.effects.filter((f) => f.life <= 0)) f.mesh.dispose();
    this.effects = this.effects.filter((f) => f.life > 0);
    this.scene.render();
  }
  project(x: number, z: number) {
    const v = Vector3.Project(
      new Vector3(x, 0, z),
      Matrix.Identity(),
      this.scene.getTransformMatrix(),
      this.camera.viewport.toGlobal(
        this.engine.getRenderWidth(),
        this.engine.getRenderHeight(),
      ),
    );
    const r = this.canvas.getBoundingClientRect();
    return {
      x: r.left + (v.x * r.width) / this.engine.getRenderWidth(),
      y: r.top + (v.y * r.height) / this.engine.getRenderHeight(),
    };
  }
  grounding() {
    const up = this.camera.getDirection(Vector3.Up()),
      right = this.camera.getDirection(Vector3.Right());
    const viewport = this.camera.viewport.toGlobal(
      this.engine.getRenderWidth(),
      this.engine.getRenderHeight(),
    );
    const project = (p: Vector3) =>
      Vector3.Project(
        p,
        Matrix.Identity(),
        this.scene.getTransformMatrix(),
        viewport,
      );
    return [...this.actors.entries()].flatMap(([id, v]) => {
      if (!v.contact) return [];
      const c = v.contact,
        visual = v.plane.position
          .subtract(right.scale(c.right))
          .subtract(up.scale(c.up));
      return [
        {
          id,
          dir: c.dir,
          frame: c.frame,
          supportY: c.point.y,
          worldError: Vector3.Distance(visual, c.point),
          pixelError: Vector3.Distance(project(visual), project(c.point)),
        },
      ];
    });
  }
  aim(clientX: number, clientY: number): Point | null {
    const rect = this.canvas.getBoundingClientRect();
    const pick = this.scene.pick(
      clientX - rect.left,
      clientY - rect.top,
      (m) =>
        m.name === "Environment_Meadow" ||
        m.name === "Environment_Moss" ||
        m.name === "Environment_Ochre trail",
    );
    return pick?.pickedPoint
      ? { x: pick.pickedPoint.x, z: pick.pickedPoint.z }
      : null;
  }
  dispose() {
    this.loadVersion++;
    this.scene.dispose();
    this.engine.dispose();
  }
}
