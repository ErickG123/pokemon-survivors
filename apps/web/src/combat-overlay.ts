import type { Run } from "../../../packages/game-core/src/index";

type Float = { el: HTMLElement; x: number; z: number; age: number; target: number; total: number; lane: number };
const LIFE = 0.85;

/** Números de combate em DOM reutilizado. Lê apenas eventos do núcleo e soma golpes próximos no mesmo alvo. */
export class CombatOverlay {
  private floats: Float[] = [];
  private pool: HTMLElement[] = [];
  private last = -1;
  constructor(private root: HTMLElement) {}

  update(r: Run | null, dt: number, project: (x: number, z: number, lift: number) => { x: number; y: number }, reduced: boolean) {
    if (!r) {
      if (this.floats.length) this.clear();
      this.last = -1;
      return;
    }
    if (r.tick < this.last - 5) this.clear();
    let newest = Math.max(this.last, r.tick);
    for (const e of r.events) {
      if (e.tick <= this.last || r.tick - e.tick > 30) continue;
      newest = Math.max(newest, e.tick);
      if (e.kind !== "hit" || !e.at || e.to === undefined) continue;
      const mine = r.actors.some((a) => a.id === e.to && a.team === "party"),
        amount = e.amount || 0;
      const near = this.floats.find((f) => f.target === e.to && f.age < 0.16 && f.total > 0 && amount > 0);
      if (near) {
        near.total += amount;
        near.el.firstChild!.textContent = String(near.total);
        near.age = Math.min(near.age, 0.05);
        continue;
      }
      if (this.floats.length >= 18) this.release(this.floats.shift()!);
      const el = this.pool.pop() || document.createElement("div");
      const m = e.mult ?? 1;
      el.className = "hitNumber " + (mine ? "taken" : m > 1 ? "strong" : m === 0 ? "immune" : m < 1 ? "weak" : "");
      el.replaceChildren(document.createElement("b"), document.createElement("small"));
      el.firstChild!.textContent = amount ? String(amount) : "Imune";
      // Vantagem e imunidade aparecem em texto; dano reduzido, no tamanho menor do número.
      el.lastChild!.textContent = mine || !amount ? "" : m > 1 ? "Forte!" : "";
      this.root.append(el);
      this.floats.push({ el, x: e.at.x, z: e.at.z, age: 0, target: e.to, total: amount, lane: ((this.floats.length % 3) - 1) * 22 });
    }
    this.last = newest;
    this.floats = this.floats.filter((f) => {
      f.age += dt;
      if (f.age >= LIFE) {
        this.release(f);
        return false;
      }
      const p = project(f.x, f.z, 2.1),
        t = f.age / LIFE,
        rise = reduced ? 0 : 34 * (1 - (1 - t) ** 2),
        pop = reduced ? 1 : 1 + Math.max(0, 0.35 - f.age * 2.6);
      f.el.style.transform = `translate(${(p.x + f.lane).toFixed(1)}px,${(p.y - rise).toFixed(1)}px) translate(-50%,-100%) scale(${pop.toFixed(2)})`;
      f.el.style.opacity = String(Math.min(1, (1 - t) * 2.6));
      return true;
    });
  }
  private release(f: Float) {
    f.el.remove();
    this.pool.push(f.el);
  }
  clear() {
    this.floats.forEach((f) => this.release(f));
    this.floats = [];
  }
}
