import React from "react";
import { item, tiers } from "../../../../packages/game-content/src/items";

const line = { stroke: "#2b2a22", strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** Fruta genérica: corpo, brilho, cabo e folha. Só cor e forma mudam. */
const fruit = (body: string, shine: string, shape: "round" | "drop" | "heart" | "long" | "star") => {
  const d = {
    round: "M16 10c6 0 10 4 10 9s-4 9-10 9S6 24 6 19s4-9 10-9Z",
    drop: "M16 8c4 5 9 9 9 14a9 7 0 0 1-18 0c0-5 5-9 9-14Z",
    heart: "M16 27C8 22 5 18 7 13c2-4 7-3 9 0 2-3 7-4 9 0 2 5-1 9-9 14Z",
    long: "M12 9c6-1 11 2 12 8s-2 11-8 11S6 22 7 16c0-4 2-6 5-7Z",
    star: "M16 9l3 5 6 1-4 5 1 7-6-3-6 3 1-7-4-5 6-1Z",
  }[shape];
  return <><path d={d} fill={body} {...line} /><path d="M11 15c1-2 2-3 4-3" stroke={shine} strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M16 10c0-3 1-5 3-6" fill="none" {...line} /><path d="M18 6c3-2 6-1 7 1-3 2-5 1-7-1Z" fill="#6fae4a" {...line} /></>;
};
const flask = (liquid: string, mark: React.ReactNode) => (
  <><path d="M13 4h6v7l6 11c1 3-1 6-4 6H11c-3 0-5-3-4-6l6-11Z" fill="#eaf4ef" {...line} /><path d="M10 18h12l3 5c1 2-1 4-4 4H11c-3 0-5-2-4-4Z" fill={liquid} /><path d="M12 4h8" {...line} strokeWidth="2.6" />{mark}</>
);
const art: Record<string, React.ReactNode> = {
  capture_orb_plus: <><path d="M16 4l11 8-4 13H9L5 12Z" fill="#f2b64a" {...line} /><path d="M5 12h22M16 4l-5 8 5 13 5-13Z" fill="#ffd98a" {...line} /><path d="M25 3v6M22 6h6" stroke="#22645f" strokeWidth="2.4" strokeLinecap="round" /></>,
  field_kit: <><path d="M5 11h22v15H5Z" fill="#c9704d" {...line} /><path d="M11 11V7h10v4" fill="none" {...line} /><path d="M16 14v9M11.500 18.500h9" stroke="#fff6e0" strokeWidth="3.200" strokeLinecap="round" /></>,
  research_tonic: flask("#5fb2c9", <path d="M13 21h6M13 24h4" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" />),
  clinic_prep: <><path d="M7 6h18v21H7Z" fill="#fffdf2" {...line} /><path d="M12 4h8v4h-8Z" fill="#7fb46a" {...line} /><path d="M10 17h3l2-4 3 8 2-4h2" fill="none" stroke="#b5472b" strokeWidth="2" strokeLinejoin="round" /></>,
  oran_berry: fruit("#4f86d6", "#bcd8ff", "round"),
  sitrus_berry: fruit("#f0c33c", "#fff3bd", "drop"),
  pecha_berry: fruit("#f08fae", "#ffe0ea", "heart"),
  rawst_berry: fruit("#5bb8a4", "#d1f5ea", "long"),
  lum_berry: fruit("#8fc046", "#ecfac7", "star"),
  swift_tonic: flask("#8fd25f", <path d="M11 22l4-3v2l5-3-4 5v-2Z" fill="#fff" />),
  shell_tonic: flask("#b48be0", <path d="M16 18l4 2c0 4-2 6-4 7-2-1-4-3-4-7Z" fill="#fff" opacity=".85" />),
  focus_tonic: flask("#ef7d4c", <circle cx="16" cy="22" r="3" fill="none" stroke="#fff" strokeWidth="1.800" />),
  moss_infusion: <><path d="M6 13h17v9c0 4-3 6-8 6s-9-2-9-6Z" fill="#a8764c" {...line} /><path d="M23 15c5-1 5 7 0 7" fill="none" {...line} /><path d="M6 13c3-3 6 1 9-2s6 0 8 2c-4 3-13 3-17 0Z" fill="#6fae4a" {...line} /><path d="M12 8c-1-2 1-3 0-5M17 8c-1-2 1-3 0-5" fill="none" stroke="#8b9088" strokeWidth="1.600" strokeLinecap="round" /></>,
  field_quartz: <><path d="M8 27l-2-9 4-6 3 5 2-13 5 5 1 10 4-3 2 7-3 4Z" fill="#cfe6ea" {...line} /><path d="M15 5l1 21M10 12l2 14M25 16l-3 10" fill="none" stroke="#7fa9b4" strokeWidth="1.300" /></>,
  pearl_shell: <><path d="M16 27C7 26 4 19 6 11c4-6 16-6 20 0 2 8-1 15-10 16Z" fill="#e9c6c0" {...line} /><path d="M16 26V8M16 26L9 10M16 26l7-16" fill="none" stroke="#b98078" strokeWidth="1.400" /><circle cx="16" cy="21" r="4" fill="#fffdf6" {...line} /></>,
  raw_amber: <><path d="M9 9l8-4 9 6 1 9-8 8-10-2-4-9Z" fill="#e89a2e" {...line} /><path d="M12 11l5-3" stroke="#ffe3a6" strokeWidth="2.200" strokeLinecap="round" /><path d="M15 19h5M16 17l-2-2M19 17l2-2M16 21l-2 2M19 21l2 2" stroke="#4b2d0c" strokeWidth="1.500" strokeLinecap="round" /></>,
  veil_essence: <><path d="M16 3c2 6 9 9 9 16a9 9 0 0 1-18 0c0-4 3-6 4-9 1 2 2 3 3 3 1-3 0-6 2-10Z" fill="#8f7fe0" {...line} /><path d="M16 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8Z" fill="#d9d2ff" /></>,
  star_shard: <><path d="M17 3l3 9 8 2-7 5 1 9-8-5-8 3 4-8-5-7 8 0Z" fill="#7fc7f0" {...line} /><path d="M17 8l-2 7 4 5" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinejoin="round" /></>,
  old_seal: <><circle cx="16" cy="16" r="12" fill="#d9a441" {...line} /><circle cx="16" cy="16" r="8" fill="none" stroke="#7d5512" strokeWidth="1.500" /><path d="M16 10v12M11 14l10 4M21 14l-10 4" stroke="#7d5512" strokeWidth="1.700" strokeLinecap="round" /></>,
  lineage_crystal: <><path d="M16 3l8 9-8 17-8-17Z" fill="#b57be8" {...line} /><path d="M8 12h16M16 3l-3 9 3 17 3-17Z" fill="#dcb8ff" {...line} /></>,
};

/** Ícone original do item, com a borda da raridade. */
export function ItemIcon({ id, size = 36 }: { id: string; size?: number }) {
  const d = item(id);
  return (
    <span className="itemIcon" style={{ width: size, height: size, "--tier": tiers[d?.tier || "common"].color } as React.CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.82} height={size * 0.82}>{art[id]}</svg>
    </span>
  );
}
export const hasArt = (id: string) => !!art[id];
export function TierTag({ id }: { id: string }) {
  const t = tiers[item(id)?.tier || "common"];
  return <small className="tierTag" style={{ "--tier": t.color } as React.CSSProperties}>{t.name}</small>;
}
