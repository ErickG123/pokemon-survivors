import React from "react";
import spriteData from "../../../../packages/game-content/data/sprites.json";

export function Portrait({
  id,
  animated = false,
  size = 34,
}: {
  id: number;
  animated?: boolean;
  size?: number;
}) {
  const a = (
    spriteData.species as Record<
      string,
      {
        animations: {
          Idle: {
            file: string;
            width: number;
            height: number;
            frames: number;
            visibleHeight: number;
          };
        };
      }
    >
  )[id]?.animations.Idle;
  if (!a) return <span className="portrait" />;
  const scale = size / a.visibleHeight;
  return (
    <span
      className={"portrait " + (animated ? "animated" : "")}
      style={{ width: size + 8, height: size + 8 }}
      aria-hidden="true"
    >
      <i
        style={
          {
            width: a.width * scale,
            height: a.height * scale,
            backgroundImage: `url(/sprites/${a.file})`,
            backgroundSize: `${a.frames * 100}% 800%`,
            "--frames": a.frames,
            "--end":
              (a.frames > 1 ? (100 * a.frames) / (a.frames - 1) : 0) + "%",
          } as React.CSSProperties
        }
      />
    </span>
  );
}
