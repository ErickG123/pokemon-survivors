import React from "react";
import index from "../../../../packages/game-content/data/sprite-index.json";

/** [largura, altura, quadros, altura visível, tem retrato] do clipe parado. */
const clips = index as unknown as Record<string, [number, number, number, number, number] | undefined>;

export function Portrait({ id, animated = false, size = 34, unknown = false }: { id: number; animated?: boolean; size?: number; unknown?: boolean }) {
  const a = clips[id];
  if (!a || unknown) return <span className="portrait unknown" style={{ width: size + 8, height: size + 8, fontSize: size * 0.6 }} aria-hidden="true">?</span>;
  const [width, height, frames, visible, face] = a;
  if (face && !animated) return <span className="portrait face" style={{ width: size + 8, height: size + 8 }} aria-hidden="true"><img src={`/portraits/${id}.png`} width={size + 4} height={size + 4} alt="" loading="lazy" /></span>;
  const scale = size / visible;
  return (
    <span className={"portrait " + (animated ? "animated" : "")} style={{ width: size + 8, height: size + 8 }} aria-hidden="true">
      <i
        style={{
          width: width * scale, height: height * scale, backgroundImage: `url(/sprites/${id}-Idle.png)`, backgroundSize: `${frames * 100}% 800%`,
          "--frames": frames, "--end": (frames > 1 ? (100 * frames) / (frames - 1) : 0) + "%",
        } as React.CSSProperties}
      />
    </span>
  );
}
