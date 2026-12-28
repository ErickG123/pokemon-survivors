import { evolutionsOf, restricted } from "../../game-content/src/index";
import { stunned } from "./effects";
import { emit, tally, type Actor, type Command, type Run } from "./types";

/** Níveis da saída que dão direito a uma evolução. */
export const FIELD_EVOLUTION = [3, 6];
/** Formas seguintes que existem no elenco. Forma restrita nunca é alcançada por evolução. */
export const formsOf = (id: number) => evolutionsOf(id).map((b) => b.to).filter((to) => !restricted(to));
const depth = (id: number): number => Math.max(0, ...formsOf(id).map((to) => 1 + depth(to)));
/** Formas que esta criatura pode assumir agora. Vazio quando não há direito pendente. */
export const growthOf = (a: Pick<Actor, "species" | "owed">) => (a.owed ? formsOf(a.species) : []);

/** Dá o direito a quem ainda tem forma seguinte. Ele fica guardado até ser usado ou a saída acabar. */
export function owe(r: Run) {
  for (const a of r.actors) if (a.team === "party") a.owed = Math.min(depth(a.species), (a.owed || 0) + 1) || undefined;
}
/** Motivo de não evoluir agora, igual para a tela e para o núcleo. */
export function growthProblem(a: Actor, to: number): string | undefined {
  if (!growthOf(a).includes(to)) return "forma";
  if (a.hp <= 0) return "caido";
  if (a.action || (a.dodgeTime || 0) > 0 || stunned(a)) return "ocupado";
}
function grow(r: Run, a: Actor, to: number) {
  const ratio = a.hp / a.maxHp;
  a.species = to;
  a.owed = Math.min(depth(to), a.owed! - 1) || undefined;
  a.maxHp += 12;
  a.hp = Math.round(a.maxHp * ratio);
  if (!(r.evolved ??= []).includes(to)) r.evolved.push(to);
  tally(r, a, "evolutions");
  emit(r, { kind: "evolve", from: a.id, amount: to, at: { x: a.x, z: a.z } });
}
/**
 * Uma evolução por criatura e por tick. Caminho único evolui sozinho, salvo se o jogador pediu para decidir;
 * com mais de um caminho a escolha é sempre dele.
 */
export function advanceGrowth(r: Run, party: Actor[], commandOf: (a: Actor) => Command | undefined) {
  for (const a of party) {
    if (!a.owed) continue;
    const c = commandOf(a),
      forms = growthOf(a),
      asked = c?.evolve?.actor === a.id ? c.evolve.to : undefined,
      to = asked ?? (forms.length === 1 && !c?.holdEvolve ? forms[0] : undefined);
    if (to !== undefined && !growthProblem(a, to)) grow(r, a, to);
  }
}
