import type { Gate, Run } from "./types";

/** Portão que barra a passagem agora: ainda não aberto, ou alagado pela maré. */
export const gateShut = (r: Run, g: Gate) => (g.tide === undefined ? !!r.venture && !r.opened?.includes(g.id) : r.venture?.tide === g.tide);
/** Põe na colisão desta saída exatamente os portões fechados. O mundo original não é alterado. O cliente online chama a cada estado recebido. */
export function syncGates(r: Run) {
  const shut = (r.world.gates || []).filter((g) => gateShut(r, g)),
    now = new Set(r.world.colliders.flatMap((c) => (c.gate ? [c.gate] : [])));
  if (now.size === shut.length && shut.every((g) => now.has(g.id))) return;
  const solid = shut.flatMap((g) => {
    const step = 0.8,
      n = Math.max(2, Math.ceil(g.w / step));
    return Array.from({ length: n + 1 }, (_, i) => ({ x: g.x + (g.axis ? 0 : g.w * (i / n - 0.5)), z: g.z + (g.axis ? g.w * (i / n - 0.5) : 0), r: Math.max(0.55, g.d / 2), kind: "gate", gate: g.id }));
  });
  r.world = { ...r.world, colliders: [...r.world.colliders.filter((c) => !c.gate), ...solid] };
}
