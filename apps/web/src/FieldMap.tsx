import React from "react";
import type { Run } from "../../../packages/game-core/src/index";
import { placeOf } from "./ui-text";

/** O fundo é o recorte da própria pintura do chão gerada com o mundo; marcadores vêm do estado da expedição. */
export function FieldMap({ run, large = false }: { run: Run; large?: boolean }) {
  const w = run.world,
    [x0, x1, z0, z1] = w.chart || w.bounds;
  const party = run.actors.filter((a) => a.team === "party"),
    lead = party[run.active];
  // Compacto: recorte de 34 m centrado no líder. Expandido: região inteira.
  const span = 34;
  const cx = lead ? Math.min(Math.max(lead.x, x0 + span / 2), x1 - span / 2) : (x0 + x1) / 2,
    cz = lead ? Math.min(Math.max(lead.z, z0 + span / 2), z1 - span / 2) : (z0 + z1) / 2;
  const box = large ? [x0, z0, x1 - x0, z1 - z0] : [cx - span / 2, cz - span / 2, span, span];
  const ready = run.contract === "research" ? run.progress >= 1 : run.defeated >= 5;
  const expedition = !run.mode || run.mode === "expedition";
  const goal = ready || run.contract === "defense" ? w.exit : w.objective;
  const edge = {
    x: Math.min(Math.max(goal.x, box[0] + 1.8), box[0] + box[2] - 1.8),
    z: Math.min(Math.max(goal.z, box[1] + 1.8), box[1] + box[3] - 1.8),
  };
  const k = large ? 1.25 : 1;
  return (
    <svg className={"fieldmap " + (large ? "large" : "")} viewBox={box.join(" ")} role="img" aria-label="Mapa da expedição">
      <image href={`/world/${placeOf(w).file}-map.jpg`} x={x0} y={z0} width={x1 - x0} height={z1 - z0} preserveAspectRatio="none" />
      {w.colliders.filter((c) => c.kind === "tree" && c.z >= z0).map((c, i) => (
        <circle key={i} cx={c.x} cy={c.z} r={c.r * 2.4} className={"mapTree " + (w.biome || "")} />
      ))}
      {w.landmarks?.map((m, i) => (
        <path key={i} d={`M${m.x - 0.9 * k} ${m.z + 0.7 * k} v${-0.9 * k} l${0.9 * k} ${-0.8 * k} l${0.9 * k} ${0.8 * k} v${0.9 * k} Z`} className="mapMark" />
      ))}
      {w.pois?.filter((p) => p.z >= z0 && !run.opened?.includes(p.id)).map((p) => (
        <circle key={p.id} cx={p.x} cy={p.z} r={0.55 * k} className={"mapPoi " + p.kind} />
      ))}
      <circle cx={w.exit.x} cy={w.exit.z} r={1.5 * k} className={"mapExit " + (ready ? "ready" : "")} />
      {run.actors.filter((a) => a.team === "wild" && a.hp > 0).map((a) => (
        <circle key={a.id} cx={a.x} cy={a.z} r={(a.boss ? 1 : 0.6) * k} className={"mapWild " + (a.boss ? "boss" : "")} />
      ))}
      {expedition && run.contract === "research" && !ready && (
        <path d={`M${edge.x} ${edge.z - 1.5 * k} l${1.2 * k} ${1.5 * k} l${-1.2 * k} ${1.5 * k} l${-1.2 * k} ${-1.5 * k} Z`} className="mapGoal" />
      )}
      {expedition && ready && <circle cx={edge.x} cy={edge.z} r={0.9 * k} className="mapGoal" />}
      {party.map((a, i) => a.hp > 0 && i !== run.active && <circle key={a.id} cx={a.x} cy={a.z} r={0.55 * k} className="mapAlly" />)}
      {lead && (
        <path transform={`translate(${lead.x} ${lead.z}) rotate(${(Math.atan2(lead.facing.x, -lead.facing.z) * 180) / Math.PI})`} d={`M0 ${-1.4 * k} L${1 * k} ${1.1 * k} L0 ${0.5 * k} L${-1 * k} ${1.1 * k} Z`} className="mapLead" />
      )}
    </svg>
  );
}
