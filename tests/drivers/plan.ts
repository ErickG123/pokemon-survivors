import { syncGates } from "../../packages/game-core/src/gates";
import { route } from "../../packages/game-core/src/movement";
import type { Run } from "../../packages/game-core/src/types";
import { venture } from "../../packages/game-content/src/ventures";

type Spot = { id: string; kind: string; x: number; z: number };
type Known = Pick<Run, "venture"> & { active: number; actors: { team: string; x: number; z: number }[]; world: Pick<Run["world"], "colliders"> & { pois?: Spot[] } };
const gap = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
const reaches = (r: Known, me: { x: number; z: number }, p: Spot) => {
  const path = route(r.world as Run["world"], me, p),
    end = path[path.length - 1];
  return !!end && gap(end, p) < 3.2;
};
/** Próximo ponto da incursão que um jogador atento buscaria, só com o que o HUD mostra. */
export function nextMark(r: Known, me: { x: number; z: number }): Spot | undefined {
  const v = r.venture,
    stage = venture(v?.id)?.stages[v!.stage],
    at = (id?: string) => r.world.pois?.find((p) => p.id === id);
  if (!v || !stage?.targets) return;
  if (stage.kind === "sequence") return at(v.order[v.lit.length]);
  if (stage.kind === "align") {
    // Primeiro a inscrição, que revela a direção; depois o disco dela.
    for (const [i, id] of stage.targets.entries()) {
      const sign = "sign-" + (i + 1);
      if (!v.read.includes(sign)) return at(sign);
      if (v.turn![id] !== v.want![id]) return at(id);
    }
    return;
  }
  const left = stage.targets.filter((t) => !v.lit.includes(t)).map((t) => at(t)!);
  if (v.tide === undefined) return left[0];
  // Maré: o que dá para alcançar agora; senão, a alavanca que abre caminho para o que falta; senão, qualquer uma ao alcance.
  const now = left.find((p) => reaches(r, me, p));
  if (now) return now;
  const levers = r.world.pois!.filter((p) => p.kind === "lever" && reaches(r, me, p)).sort((a, b) => gap(a, me) - gap(b, me)),
    turned = { ...r, venture: { ...v, tide: v.tide ? 0 : 1 } } as unknown as Run;
  syncGates(turned);
  return levers.find((l) => left.some((p) => reaches(turned as unknown as Known, l, p))) || levers[0];
}
