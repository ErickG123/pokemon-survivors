import React from "react";
import type { Run } from "../../../packages/game-core/src/index";
export function FieldMap({
  run,
  large = false,
}: {
  run: Run;
  large?: boolean;
}) {
  const p = run.actors.filter((a) => a.team === "party")[run.active],
    x = (n: number) => (n + 40) * 2,
    y = (n: number) => (n + 40) * 2;
  return (
    <svg
      className={"fieldmap " + (large ? "large" : "")}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Mapa da expedição"
    >
      <rect width="160" height="160" fill="#223e32" />
      <rect x={x(22)} y="0" width="36" height="160" fill="#327784" />
      <path
        d={`M ${x(-3)} 8 V 150 M 30 ${y(12)} H 117`}
        stroke="#a49161"
        strokeWidth="8"
        fill="none"
      />
      {run.world.colliders.map((c, i) => (
        <circle
          key={i}
          cx={x(c.x)}
          cy={y(c.z)}
          r={c.r * 2 + 1}
          fill="#6d925d"
        />
      ))}
      <path
        d={`M ${x(run.world.objective.x)} ${y(run.world.objective.z) - 5} l 5 5 -5 5 -5 -5 Z`}
        fill="#f4c773"
      />
      <circle
        cx={x(run.world.exit.x)}
        cy={y(run.world.exit.z)}
        r="4"
        fill="none"
        stroke="#ffe29b"
        strokeWidth="2"
      />
      <circle
        cx={x(p.x)}
        cy={y(p.z)}
        r="3.5"
        fill="#eaffdf"
        stroke="#294b39"
        strokeWidth="1.5"
      />
    </svg>
  );
}
