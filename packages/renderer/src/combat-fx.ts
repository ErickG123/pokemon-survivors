import type { Event, Point, Run } from "../../game-core/src/index";
import { CAPTURE_TICKS } from "../../game-core/src/index";
import { elements, moves } from "../../game-content/src/index";
import { rgb, Shape, type FxBatch, type RGB } from "./fx";

type Ground = (p: Point) => number;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const WHITE: RGB = [1, 1, 1];
const tone = (type?: string) => rgb(elements[type || ""] || "#ffe2a8");

/** Traduz eventos do núcleo em efeitos. Nunca decide dano, alvo ou duração de regra. */
export class CombatFx {
  constructor(
    private fx: FxBatch,
    private ground: Ground,
  ) {}
  reduced = false;

  private burst(p: Point, y: number, n: number, make: (a: number, i: number) => Parameters<FxBatch["spawn"]>[0]) {
    const count = this.reduced ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) this.fx.spawn(make((i / count) * Math.PI * 2 + rand(-0.3, 0.3), i));
    void p;
    void y;
  }

  cast(e: Event) {
    if (!e.at || !e.toAt) return;
    const { at, toAt } = e,
      dx = toAt.x - at.x,
      dz = toAt.z - at.z,
      len = Math.hypot(dx, dz) || 1,
      ux = dx / len,
      uz = dz / len;
    const y = this.ground(at) + 0.75,
      color = tone(e.type),
      heading = Math.atan2(uz, ux);
    const shape = (e.move && moves[e.move]?.fx) || "element";
    if (e.move && moves[e.move]?.shot) {
      // O projétil tem posição própria na simulação; aqui é só o clarão da saída.
      this.fx.spawn({ x: at.x + ux * 0.6, y, z: at.z + uz * 0.6, life: 0.18, size: 0.9, grow: 0.6, color, shape: Shape.star, add: 0.7 });
      this.fx.spawn({ x: at.x + ux * 0.4, y: y - 0.7, z: at.z + uz * 0.4, life: 0.3, size: 0.4, grow: 2, color, shape: Shape.ring, param: 0.1, flat: true, alpha: 0.7 });
      return;
    }
    if (shape === "claw") {
      // Três riscos paralelos na cor do tipo.
      for (let i = -1; i < 2; i++)
        this.fx.spawn({ x: at.x + ux * 1.3 - uz * i * 0.42, y: y - 0.05 + i * 0.12, z: at.z + uz * 1.3 + ux * i * 0.42, vx: ux * 7, vz: uz * 7, drag: 6, delay: (i + 1) * 0.035, life: 0.24, size: 1.05, grow: 0.7, rot: heading - Math.PI / 2, color: i ? color : WHITE, shape: Shape.slash, flat: true, alpha: 0.95, add: 0.4 });
    } else if (shape === "wave") {
      // Frente aberta: o desenho cobre o mesmo cone que o golpe alcança.
      for (let i = 0; i < (this.reduced ? 9 : 26); i++) {
        const a = heading + rand(-1.4, 1.4),
          v = rand(0.8, 1.05) * len * 3.2;
        this.fx.spawn({ x: at.x, y: y - 0.3 + rand(-0.1, 0.3), z: at.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: rand(0, 1.2), drag: 3, life: rand(0.35, 0.55), size: 0.3, grow: 1.6, rot: rand(0, 6), color: [1, 0.8, 0.36], to: [0.9, 0.26, 0.08], shape: Shape.smoke, param: rand(0, 1) });
      }
      this.fx.spawn({ x: at.x + ux, y: y - 0.68, z: at.z + uz, life: 0.45, size: 0.8, grow: len, color: [1, 0.55, 0.2], shape: Shape.ring, param: 0.1, flat: true, alpha: 0.8, add: 0.6 });
    } else if (shape === "cloud") {
      for (let i = 0; i < (this.reduced ? 8 : 24); i++) {
        const a = i * 2.4,
          d = (len * Math.sqrt((i + 1) / 24)) * 0.95;
        this.fx.spawn({ x: at.x + Math.cos(a) * d * 0.3, y: y + rand(-0.4, 0.5), z: at.z + Math.sin(a) * d * 0.3, vx: Math.cos(a) * d * 1.6, vz: Math.sin(a) * d * 1.6, vy: rand(0, 0.6), drag: 2, delay: i * 0.008, life: rand(0.7, 1.1), size: 0.22, grow: 0.8, color: [0.97, 0.9, 0.5], to: [0.6, 0.85, 0.45], shape: i % 3 ? Shape.glow : Shape.star, alpha: 0.75 });
      }
      this.fx.spawn({ x: at.x, y: y - 0.7, z: at.z, life: 0.5, size: 0.6, grow: len, color, shape: Shape.ring, param: 0.08, flat: true, alpha: 0.8 });
    } else if (shape === "rush") {
      // Esteira do ponto de partida até onde o núcleo levou o atacante.
      for (let i = 0; i < (this.reduced ? 8 : 22); i++) {
        const k = i / 22;
        this.fx.spawn({ x: at.x + ux * 3 * k, y: y - 0.45, z: at.z + uz * 3 * k, vx: -uz * rand(-2.6, 2.6), vz: ux * rand(-2.6, 2.6), vy: rand(1.5, 3.6), gravity: 10, delay: k * 0.05, life: 0.45, size: 0.15, stretch: 1.6, color: i % 3 ? color : WHITE, shape: Shape.streak, add: 0.25 });
      }
      this.fx.spawn({ x: at.x + ux * 3.4, y: y - 0.3, z: at.z + uz * 3.4, life: 0.3, size: 1.5, grow: 1, rot: heading - Math.PI / 2, color, shape: Shape.slash, flat: true, alpha: 0.9, add: 0.4 });
    } else if (e.type === "grass") {
      // Leque de folhas que corta o ar em espiral.
      for (let i = 0; i < (this.reduced ? 5 : 13); i++) {
        const spread = (i - 6) * 0.055,
          c = Math.cos(spread),
          s = Math.sin(spread),
          v = rand(20, 28);
        this.fx.spawn({
          x: at.x + ux * 0.5, y: y + rand(-0.25, 0.3), z: at.z + uz * 0.5,
          vx: (ux * c - uz * s) * v, vz: (uz * c + ux * s) * v, vy: rand(-0.5, 1), drag: 1.5,
          life: len / 24, delay: i * 0.008, size: rand(0.2, 0.32), rot: rand(0, 6), spin: 16, color, to: [0.75, 0.95, 0.4], shape: Shape.leaf,
        });
      }
      this.fx.spawn({ x: at.x + ux, y: y - 0.55, z: at.z + uz, life: 0.24, size: 1.1, grow: 0.9, rot: heading - Math.PI / 2, color, shape: Shape.slash, flat: true, alpha: 0.7, add: 0.5 });
    } else if (e.type === "fire") {
      // Jato que abre e vira fumaça.
      for (let i = 0; i < (this.reduced ? 6 : 18); i++) {
        const v = rand(13, 26);
        this.fx.spawn({
          x: at.x + ux * 0.5, y: y + rand(-0.15, 0.2), z: at.z + uz * 0.5,
          vx: ux * v + rand(-1.6, 1.6), vz: uz * v + rand(-1.6, 1.6), vy: rand(0, 1.8), drag: 2.4,
          life: rand(0.22, 0.42), delay: i * 0.007, size: rand(0.2, 0.36), grow: 1.3, rot: rand(0, 6), color: [1, 0.86, 0.42], to: [0.93, 0.28, 0.08], shape: Shape.smoke, param: rand(0, 1),
        });
      }
      for (let i = 1; i < 4; i++)
        this.fx.spawn({ x: at.x + (dx * i) / 4, y: y - 0.7, z: at.z + (dz * i) / 4, life: 0.5, delay: i * 0.05, size: 0.95, color: [1, 0.45, 0.12], shape: Shape.glow, flat: true, alpha: 0.6, add: 1 });
    } else if (e.type === "water") {
      // Fio contínuo de gotas alongadas na direção do jato.
      for (let i = 0; i < (this.reduced ? 7 : 20); i++) {
        const v = 27;
        this.fx.spawn({
          x: at.x + ux * 0.5, y: y + Math.sin(i * 0.9) * 0.12, z: at.z + uz * 0.5,
          vx: ux * v - uz * Math.sin(i) * 0.9, vz: uz * v + ux * Math.sin(i) * 0.9, vy: 1.1, gravity: 7,
          life: len / v, delay: i * 0.011, size: 0.17, stretch: 2.1, rot: -Math.atan2(ux, -uz * 0.57) + Math.PI, color: i % 3 ? color : [0.9, 0.98, 1], shape: Shape.streak, add: 0.25,
        });
      }
    } else {
      // Golpe básico: arco curto junto ao atacante, na direção do alvo.
      this.fx.spawn({ x: at.x + ux * 0.95, y: y - 0.1, z: at.z + uz * 0.95, vx: ux * 5, vz: uz * 5, drag: 6, life: 0.17, size: 0.82, grow: 0.5, rot: heading - Math.PI / 2, color: [1, 0.96, 0.82], shape: Shape.slash, flat: true, alpha: 0.95, add: 0.35 });
    }
  }

  hit(e: Event) {
    if (!e.at) return;
    const y = this.ground(e.at) + 0.8,
      color = tone(e.type),
      p = e.at;
    if (!e.amount) {
      this.fx.spawn({ x: p.x, y, z: p.z, life: 0.3, size: 0.8, color: [0.75, 0.78, 0.85], shape: Shape.ring, param: 0.09 });
      return;
    }
    const strong = (e.mult || 1) > 1;
    this.fx.spawn({ x: p.x, y, z: p.z, life: 0.16, size: strong ? 1.25 : 0.85, grow: 0.4, rot: rand(0, 1.5), color: e.type === "normal" ? [1, 0.9, 0.62] : color, shape: Shape.star, add: 0.6 });
    if (e.type === "water") {
      this.burst(p, y, 8, (a) => ({ x: p.x, y, z: p.z, vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, vy: rand(2, 4), gravity: 13, life: 0.42, size: 0.1, stretch: 1.6, color: [0.75, 0.93, 1], shape: Shape.streak }));
      this.fx.spawn({ x: p.x, y: y - 0.74, z: p.z, life: 0.42, size: 0.5, grow: 1.7, color, shape: Shape.ring, param: 0.12, flat: true });
    } else if (e.type === "fire")
      this.burst(p, y, 7, (a) => ({ x: p.x, y, z: p.z, vx: Math.cos(a) * 2.2, vz: Math.sin(a) * 1.6, vy: rand(1.5, 3.4), drag: 2, life: rand(0.3, 0.55), size: 0.2, grow: 0.9, color: [1, 0.7, 0.25], to: [0.35, 0.22, 0.2], shape: Shape.smoke, param: rand(0, 1) }));
    else if (e.type === "grass")
      this.burst(p, y, 7, (a) => ({ x: p.x, y, z: p.z, vx: Math.cos(a) * 3, vz: Math.sin(a) * 2.2, vy: rand(1, 3), gravity: 7, life: 0.5, size: 0.2, rot: a, spin: 10, color, shape: Shape.leaf }));
    else
      this.burst(p, y, 5, (a) => ({ x: p.x, y, z: p.z, vx: Math.cos(a) * 4, vy: Math.sin(a) * 3.4, life: 0.2, size: 0.08, stretch: 3, rot: a - Math.PI / 2, color: e.type === "normal" ? [1, 0.95, 0.8] : color, shape: Shape.streak, add: 0.4 }));
  }

  /** Projétil em voo, na posição que a simulação usa para o acerto. */
  shot(s: { x: number; z: number; dir: Point; type: string; team: string; skill: boolean }, clock: number) {
    const y = this.ground(s) + 0.8,
      hostile = s.team === "wild",
      color = hostile ? ([1, 0.42, 0.26] as RGB) : tone(s.type),
      size = s.skill ? 0.34 : hostile ? 0.32 : 0.2;
    this.fx.draw(s.x, y, s.z, size * 2, size * 2, Shape.glow, color, 0.75, { add: 1 });
    if (s.type === "water") this.fx.draw(s.x, y, s.z, size * 0.7, size * 1.7, Shape.streak, [0.88, 0.97, 1], 1, { rot: -Math.atan2(s.dir.x, -s.dir.z * 0.57) + Math.PI });
    else this.fx.draw(s.x, y, s.z, size, size, s.type === "fire" ? Shape.smoke : Shape.star, s.type === "fire" ? [1, 0.86, 0.45] : [1, 0.96, 0.84], 1, { rot: clock * 9, param: (clock * 3) % 1 });
    for (let i = 1; i < 4; i++) {
      const back = i * 0.34;
      this.fx.draw(s.x - s.dir.x * back, y, s.z - s.dir.z * back, size * (1 - i * 0.2), size * (1 - i * 0.2), s.type === "fire" ? Shape.smoke : Shape.glow, color, 0.6 - i * 0.14, { add: 0.6, param: (clock * 3 + i * 0.3) % 1 });
    }
  }

  /** Eventos pontuais; captura e evolução têm sequência própria, guiada pelo tick. */
  play(e: Event) {
    if (e.kind === "cast") return this.cast(e);
    if (e.kind === "hit") return this.hit(e);
    const p = e.at;
    if (!p) return;
    const y = this.ground(p);
    if (e.kind === "alert") {
      this.fx.spawn({ x: p.x, y: y + 2.5, z: p.z, vy: 0.5, drag: 3, life: 0.6, size: 0.34, color: [1, 0.72, 0.3], shape: Shape.pointer });
      this.fx.spawn({ x: p.x, y: y + 2.1, z: p.z, life: 0.35, size: 0.3, grow: 1.6, color: [1, 0.8, 0.4], shape: Shape.ring, param: 0.14 });
    } else if (e.kind === "fizzle" || e.kind === "spit")
      this.burst(p, y, 6, (a) => ({ x: p.x, y: y + 0.8, z: p.z, vx: Math.cos(a) * 2, vz: Math.sin(a) * 1.6, vy: rand(0.4, 1.6), drag: 3, life: 0.35, size: 0.16, grow: 0.9, color: tone(e.type), shape: Shape.smoke, param: rand(0, 1) }));
    else if (e.kind === "blast") {
      const c = tone(e.type), size = e.amount || 1.4;
      this.fx.spawn({ x: p.x, y: y + 0.06, z: p.z, life: 0.4, size: size * 0.5, grow: size * 1.6, color: c, shape: Shape.ring, param: 0.14, flat: true, add: 0.5 });
      this.burst(p, y, 14, (a) => ({ x: p.x + Math.cos(a) * 0.4, y: y + 0.2, z: p.z + Math.sin(a) * 0.3, vx: Math.cos(a) * 3, vz: Math.sin(a) * 2.4, vy: rand(1, 3.6), gravity: 8, life: 0.55, size: 0.24, grow: 0.6, color: c, shape: Shape.smoke, param: rand(0, 1) }));
    } else if (e.kind === "gate" || e.kind === "boss" || e.kind === "rally" || e.kind === "stage")
      this.burst(p, y, 26, (a, i) => ({ x: p.x + Math.cos(a) * 1.4, y: y + 0.2, z: p.z + Math.sin(a) * 0.8, vy: rand(1.6, 4), life: rand(0.7, 1.2), delay: i * 0.012, size: 0.22, color: e.kind === "boss" ? [0.72, 0.6, 1] : [1, 0.86, 0.5], shape: Shape.star, add: 0.6 }));
    else if (e.kind === "mislit" || e.kind === "line_lost" || e.kind === "use_reject")
      this.fx.spawn({ x: p.x, y: y + 0.9, z: p.z, life: 0.45, size: 0.8, grow: -0.3, color: [1, 0.46, 0.38], shape: Shape.ring, param: 0.1 });
    else if (e.kind === "evade")
      this.fx.spawn({ x: p.x, y: y + 0.85, z: p.z, life: 0.35, size: 0.7, grow: 1.4, color: [0.75, 0.94, 1], shape: Shape.ring, param: 0.08, add: 0.5 });
    else if (e.kind === "use" || e.kind === "cleanse")
      this.burst(p, y, 12, (a, i) => ({ x: p.x + Math.cos(a) * 0.5, y: y + 0.2, z: p.z + Math.sin(a) * 0.4, vy: rand(1.4, 3), delay: i * 0.015, life: 0.65, size: 0.17, color: [0.72, 1, 0.66], to: [1, 0.95, 0.6], shape: Shape.star, add: 0.6 }));
    else if (e.kind === "rustle")
      this.burst(p, y, 9, (a) => ({ x: p.x, y: y + 0.4, z: p.z, vx: Math.cos(a) * 2, vz: Math.sin(a) * 1.6, vy: rand(1, 2.6), gravity: 6, life: 0.6, size: 0.18, rot: a, spin: 8, color: [0.6, 0.8, 0.36], shape: Shape.leaf }));
    else if (e.kind === "sample" || e.kind === "cache" || e.kind === "harvest" || e.kind === "sign" || e.kind === "lit")
      this.burst(p, y, 18, (a, i) => ({ x: p.x + Math.cos(a) * 0.4, y: y + 0.4, z: p.z + Math.sin(a) * 0.35, vx: Math.cos(a) * 0.8, vz: Math.sin(a) * 0.6, vy: rand(1.6, 3.6), gravity: 3, delay: i * 0.012, life: rand(0.6, 1), size: 0.17, color: e.kind === "cache" ? [1, 0.84, 0.4] : [0.66, 1, 0.8], shape: Shape.star, add: 0.6 }));
    else if (e.kind === "dodge")
      this.burst(p, y, 4, (a) => ({ x: p.x + Math.cos(a) * 0.25, y: y + 0.12, z: p.z + Math.sin(a) * 0.2, vx: Math.cos(a) * 0.9, vz: Math.sin(a) * 0.7, vy: 0.7, life: 0.38, size: 0.22, grow: 1.1, color: [0.93, 0.89, 0.78], alpha: 0.7, shape: Shape.smoke, param: rand(0, 1) }));
    else if (e.kind === "defeat")
      this.burst(p, y, 10, (a) => ({ x: p.x, y: y + 0.6, z: p.z, vx: Math.cos(a) * 2.4, vz: Math.sin(a) * 1.8, vy: rand(0.6, 2), drag: 2.5, life: 0.6, size: 0.28, grow: 0.8, color: [0.95, 0.93, 0.86], alpha: 0.85, shape: Shape.smoke, param: rand(0, 1) }));
    else if (e.kind === "pickup")
      this.burst(p, y, 8, (a) => ({ x: p.x + Math.cos(a) * 0.4, y: y + 0.2, z: p.z + Math.sin(a) * 0.3, vy: rand(1.6, 3), life: 0.55, size: 0.16, color: [1, 0.86, 0.45], shape: Shape.star, add: 0.6 }));
    else if (e.kind === "mend" || e.kind === "revive")
      this.burst(p, y, e.kind === "mend" ? 7 : 20, (a, i) => ({ x: p.x + Math.cos(a) * 0.55, y: y + 0.15, z: p.z + Math.sin(a) * 0.45, vy: rand(1.2, 2.8), delay: i * 0.02, life: 0.7, size: 0.17, color: [0.66, 1, 0.6], to: [1, 0.95, 0.6], shape: Shape.star, add: 0.6 }));
    else if (e.kind === "capture_reject")
      this.fx.spawn({ x: p.x, y: y + 0.05, z: p.z, life: 0.45, size: 1.1, grow: -0.35, color: [1, 0.46, 0.38], shape: Shape.ring, param: 0.1, flat: true });
    else if (e.kind === "objective" || e.kind === "extract")
      this.burst(p, y, 22, (a, i) => ({ x: p.x + Math.cos(a) * 1.3, y: y + 0.2, z: p.z + Math.sin(a) * 1.1, vy: rand(2, 4.6), life: rand(0.7, 1.2), delay: i * 0.015, size: 0.2, color: [1, 0.85, 0.42], to: [0.55, 1, 0.8], shape: Shape.star, add: 0.7 }));
    else if (e.kind === "swap") this.fx.spawn({ x: p.x, y: y + 0.05, z: p.z, life: 0.35, size: 0.6, grow: 1.2, color: [1, 0.9, 0.55], shape: Shape.ring, param: 0.12, flat: true });
  }

  /** Efeito contínuo do estado aplicado, enquanto o núcleo disser que ele dura. */
  status(p: Point, kind: string, clock: number, id: number) {
    const y = this.ground(p);
    for (let i = 0; i < 3; i++) {
      const t = (clock * 1.3 + i / 3 + id * 0.37) % 1,
        a = i * 2.1 + id;
      const x = p.x + Math.cos(a) * 0.45,
        z = p.z + Math.sin(a) * 0.3 + 0.1;
      if (kind === "burn") this.fx.draw(x, y + 0.3 + t * 1.2, z, 0.2 * (1 - t * 0.6), 0.26 * (1 - t * 0.5), Shape.smoke, [1, 0.72 - t * 0.4, 0.2], 0.9 * (1 - t), { param: i });
      else if (kind === "slow") this.fx.draw(x, y + 1.3 - t * 1.0, z, 0.09, 0.17, Shape.streak, [0.5, 0.85, 1], 1 - t, { rot: Math.PI });
      else if (kind === "poison") this.fx.draw(x, y + 0.4 + t * 1.1, z, 0.13, 0.13, Shape.ring, [0.82, 0.5, 0.9], 1 - t, { param: 0.16 });
      else if (kind === "stun") this.fx.draw(p.x + Math.cos(clock * 5 + i * 2.1) * 0.45, y + 1.75, p.z + Math.sin(clock * 5 + i * 2.1) * 0.25, 0.14, 0.14, Shape.star, [1, 0.9, 0.4], 1, { rot: clock * 4 });
      else if (kind === "frail") this.fx.draw(x, y + 1.5 - t * 0.9, z, 0.12, 0.12, Shape.pointer, [1, 0.5, 0.42], 1 - t);
      else {
        const c: RGB = kind === "haste" ? [0.62, 0.95, 0.5] : kind === "ward" ? [0.72, 0.6, 1] : kind === "regen" ? [0.55, 0.95, 0.62] : [1, 0.66, 0.34];
        if (!i) this.fx.draw(p.x, y + 0.05, p.z, 0.72, 0.72, Shape.ring, c, 0.55, { flat: true, param: 0.08 });
        this.fx.draw(x, y + 0.3 + t * 1.2, z, 0.1, 0.1, Shape.star, c, 1 - t, { add: 0.5 });
      }
    }
  }
}

export type CaptureScene = {
  tick: number; target: number; species: number;
  /** Indefinido enquanto o núcleo não sorteia: a cena não tem como adiantar o desfecho. */
  success?: boolean;
  from: Point; at: Point; done?: boolean; released?: boolean; stage: number;
};
/** Marcos da captura em segundos de simulação; somam a mesma janela em que o núcleo contém o alvo. */
const THROW = 0.34, ABSORB = 0.62, SHAKE = [0.78, 1.0, 1.2], END = CAPTURE_TICKS / 60 - 0.14;

export function drawCapture(c: CaptureScene, r: Run, fx: FxBatch, ground: Ground, orb: (x: number, y: number, z: number, scale: number, tilt: number) => void) {
  const t = (r.tick - c.tick) / 60,
    gy = ground(c.at);
  let look = { scale: 1, flash: undefined as [number, number, number, number] | undefined, hidden: false, lift: 0 };
  const restY = gy + 0.3;
  if (t < THROW) {
    const k = t / THROW,
      y0 = ground(c.from) + 0.9;
    orb(c.from.x + (c.at.x - c.from.x) * k, y0 + (gy + 1.3 - y0) * k + Math.sin(k * Math.PI) * 1.5, c.from.z + (c.at.z - c.from.z) * k, 1, k * 9);
  } else if (t < ABSORB) {
    // Contenção: a criatura vira luz e é recolhida para dentro da esfera suspensa.
    const k = (t - THROW) / (ABSORB - THROW);
    if (c.stage < 1) {
      c.stage = 1;
      fx.spawn({ x: c.at.x, y: gy + 1.2, z: c.at.z, life: 0.25, size: 1.2, color: [1, 0.86, 0.5], shape: Shape.star, add: 0.8 });
    }
    orb(c.at.x, gy + 1.5, c.at.z, 1 + Math.sin(k * Math.PI) * 0.25, 0);
    fx.draw(c.at.x, gy + 0.85, c.at.z, 0.9 * (1 - k * 0.6), 0.9, Shape.column, [1, 0.82, 0.42], 0.8, { add: 0.8 });
    look = { scale: Math.max(0.05, 1 - k), flash: [1, 0.93, 0.7, Math.min(1, k * 3)], hidden: false, lift: k * 0.9 };
  } else if (t < END || c.success === undefined) {
    if (t > END + 2.5) c.done = true;
    look.hidden = true;
    const fall = Math.min(1, (t - ABSORB) / 0.13),
      n = SHAKE.filter((s) => t > s).length;
    const last = n ? t - SHAKE[n - 1] : 9,
      tilt = last < 0.16 ? Math.sin((last / 0.16) * Math.PI * 2) * 0.55 * (n % 2 ? 1 : -1) : 0;
    if (n > c.stage - 1 && n > 0) {
      c.stage = n + 1;
      fx.spawn({ x: c.at.x, y: gy + 0.06, z: c.at.z, life: 0.4, size: 0.4, grow: 2, color: [1, 0.85, 0.5], shape: Shape.ring, param: 0.1, flat: true, alpha: 0.8 });
    }
    orb(c.at.x + tilt * 0.25, gy + 1.5 + (restY - gy - 1.5) * fall * fall, c.at.z, 1, tilt);
    // Três marcas indicam o progresso da contenção.
    for (let i = 0; i < 3; i++) fx.draw(c.at.x + (i - 1) * 0.34, gy + 1.25, c.at.z, 0.12, 0.12, Shape.star, i < n ? [1, 0.85, 0.4] : [0.35, 0.36, 0.38], i < n ? 1 : 0.6);
  } else {
    look.hidden = !!c.success;
    if (!c.released) {
      c.released = true;
      const color: RGB = c.success ? [1, 0.84, 0.4] : [1, 0.5, 0.4];
      fx.spawn({ x: c.at.x, y: restY + 0.2, z: c.at.z, life: 0.35, size: c.success ? 1.7 : 1.3, color, shape: Shape.star, add: 0.7 });
      fx.spawn({ x: c.at.x, y: gy + 0.06, z: c.at.z, life: 0.55, size: 0.6, grow: 2.6, color, shape: Shape.ring, param: 0.1, flat: true });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        fx.spawn(
          c.success
            ? { x: c.at.x, y: restY, z: c.at.z, vx: Math.cos(a) * 2.2, vz: Math.sin(a) * 1.6, vy: rand(2.5, 4.5), gravity: 6, life: 0.9, size: 0.17, color: i % 2 ? [1, 0.86, 0.45] : [0.6, 1, 0.75], shape: Shape.star, add: 0.5 }
            : { x: c.at.x, y: restY, z: c.at.z, vx: Math.cos(a) * 3.4, vz: Math.sin(a) * 2.6, vy: rand(1, 3), gravity: 9, life: 0.5, size: 0.14, rot: a, spin: 12, color: [0.95, 0.62, 0.25], shape: Shape.streak },
        );
      }
    }
    const k = Math.min(1, (t - END) / 0.14);
    if (c.success) orb(c.at.x, restY + k * 0.5, c.at.z, 1 - k, 0);
    else look = { scale: 0.3 + 0.7 * k, flash: [1, 0.9, 0.75, 1 - k], hidden: false, lift: 0 };
    if (k >= 1) c.done = true;
  }
  return look;
}

export type EvolveScene = { tick: number; actor: number; from: number; to: number; done?: boolean; stage: number };
const EVOLVE = 1.7;
/** Evolução: luz ascendente, silhueta alternando entre as formas e revelação. Não bloqueia a simulação. */
export function drawEvolve(c: EvolveScene, tick: number, p: Point, fx: FxBatch, ground: Ground, reduced: boolean) {
  const t = (tick - c.tick) / 60 / EVOLVE,
    y = ground(p);
  if (t >= 1) {
    c.done = true;
    return {};
  }
  const reveal = 0.68,
    glow = t < reveal ? Math.min(1, t * 5) : 1 - (t - reveal) / (1 - reveal);
  fx.draw(p.x, y + 1.9, p.z, 1.15, 2.4, Shape.column, [0.55, 0.95, 0.7], 0.42 * glow, { add: 0.9 });
  fx.draw(p.x, y + 0.06, p.z, 1.7, 1.7, Shape.circle, [0.9, 1, 0.7], 0.9 * glow, { flat: true, param: 1.6, add: 0.5 });
  if (!reduced)
    for (let i = 0; i < 9; i++) {
      const q = (t * 2.2 + i / 9) % 1,
        a = i * 2.4 + t * 5;
      fx.draw(p.x + Math.cos(a) * (1.2 - q * 0.6), y + q * 2.8, p.z + Math.sin(a) * (0.9 - q * 0.45), 0.13, 0.13, Shape.star, i % 2 ? [1, 0.92, 0.55] : [0.6, 1, 0.8], (1 - q) * glow, { add: 0.6 });
    }
  if (t >= reveal && !c.stage) {
    c.stage = 1;
    fx.spawn({ x: p.x, y: y + 1, z: p.z, life: 0.45, size: 2.2, color: WHITE, shape: Shape.star, add: 1 });
    fx.spawn({ x: p.x, y: y + 0.06, z: p.z, life: 0.7, size: 0.8, grow: 3, color: [0.8, 1, 0.75], shape: Shape.ring, param: 0.08, flat: true });
  }
  const swapping = t > 0.25 && t < reveal && !reduced && Math.sin(t * t * 95) > 0;
  const next = t >= reveal || swapping;
  return {
    species: next ? c.to : c.from,
    flash: [1, 1, 0.92, t < reveal ? Math.min(0.94, t * 4.5) : Math.max(0, 1 - (t - reveal) * 5)] as [number, number, number, number],
    scale: 1 + Math.sin(Math.min(1, t / reveal) * Math.PI) * 0.06,
  };
}
