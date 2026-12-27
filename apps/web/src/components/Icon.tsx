import React from "react";

/** Iconografia própria do Field Atlas, em traço único de 24 px. */
const paths = {
  attack: "M4 20 L15 9 M13 4 l7 0 0 7 M15 9 L20 4 M4 15 l5 5",
  grass: "M5 19 C5 9 11 5 20 4 C20 14 15 19 5 19 Z M5 19 L14 10",
  fire: "M12 3 C13 8 18 9 18 15 A6 6 0 0 1 6 15 C6 12 8 11 8 8 C10 9 11 7 12 3 Z M12 20 C9.500 18 10 15.500 12 14 C14 15.500 14.500 18 12 20",
  water: "M12 3 C16 9 18.500 12 18.500 15 A6.500 6 0 0 1 5.500 15 C5.500 12 8 9 12 3 Z M9 15 A3 3 0 0 0 12 18",
  normal: "M12 3 l2.600 6 6.400 .600 -4.900 4.200 1.500 6.400 -5.600 -3.400 -5.600 3.400 1.500 -6.400 -4.900 -4.200 6.400 -.600 Z",
  dodge: "M3 8 h9 M2 12 h7 M4 16 h6 M12 5 l7 7 -7 7",
  swap: "M5 9 h12 l-4 -4 M19 15 H7 l4 4",
  interact: "M8 12 V6 a1.700 1.700 0 0 1 3.400 0 V11 M11.400 11 V9.500 a1.600 1.600 0 0 1 3.200 0 V12 a1.600 1.600 0 0 1 3.200 0 v3 a6 6 0 0 1 -6 6 c-3 0 -4.500 -1.500 -6.500 -5 l-1.500 -2.600 a1.500 1.500 0 0 1 2.600 -1.400 L8 14",
  orb: "M12 3 L20 9 L17 19 H7 L4 9 Z M4 9 H20 M12 3 L8.500 9 L12 19 L15.500 9 Z",
  map: "M3 6 l6 -2 6 2 6 -2 v14 l-6 2 -6 -2 -6 2 Z M9 4 v14 M15 6 v14",
  pause: "M8 5 v14 M16 5 v14",
  auto: "M12 4 a8 8 0 1 1 -7.500 5.200 M4 4 v5.500 h5.500 M12 9 l3 3 -3 3 -3 -3 Z",
  power: "M13 3 L5 14 h6 l-1 7 8 -11 h-6 Z",
  heal: "M12 20 C4 14 3 10 4.500 7.500 C6.500 4.500 10.500 5 12 8.500 C13.500 5 17.500 4.500 19.500 7.500 C21 10 20 14 12 20 Z",
  range: "M12 12 m-8.500 0 a8.500 8.500 0 1 0 17 0 a8.500 8.500 0 1 0 -17 0 M12 12 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M12 1.500 v4 M12 18.500 v4 M1.500 12 h4 M18.500 12 h4",
  speed: "M4 17 c5 0 6 -10 16 -11 c0 7 -5 12 -11 12 Z M3 12 h4 M2 8 h6",
  coin: "M12 12 m-8.500 0 a8.500 8.500 0 1 0 17 0 a8.500 8.500 0 1 0 -17 0 M12 7 l4 5 -4 5 -4 -5 Z",
  book: "M4 5 c3 -1.500 6 -1 8 1 c2 -2 5 -2.500 8 -1 v14 c-3 -1.500 -6 -1 -8 1 c-2 -2 -5 -2.500 -8 -1 Z M12 6 v14",
  bag: "M6 9 h12 l1.500 11 h-15 Z M9 9 V7 a3 3 0 0 1 6 0 v2 M9 14 h6",
  flag: "M6 21 V4 M6 4 c4 -2 7 2 12 0 v9 c-5 2 -8 -2 -12 0",
  lock: "M6 11 h12 v9 H6 Z M8.500 11 V8 a3.500 3.500 0 0 1 7 0 v3 M12 14.500 v2.500",
  check: "M4.500 12.500 l5 5 10 -11",
  clock: "M12 12 m-8.500 0 a8.500 8.500 0 1 0 17 0 a8.500 8.500 0 1 0 -17 0 M12 7 v5 l3.500 2.500",
  trophy: "M7 4 h10 v5 a5 5 0 0 1 -10 0 Z M7 6 H4 c0 3 1 4.500 3.500 5 M17 6 h3 c0 3 -1 4.500 -3.500 5 M12 14 v4 M8 20 h8",
  gear: "M12 12 m-3.200 0 a3.200 3.200 0 1 0 6.400 0 a3.200 3.200 0 1 0 -6.400 0 M12 2.500 v4 M12 17.500 v4 M2.500 12 h4 M17.500 12 h4 M5.300 5.300 l2.800 2.800 M15.900 15.900 l2.800 2.800 M18.700 5.300 l-2.800 2.800 M8.100 15.900 l-2.800 2.800",
  people: "M8.500 8 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M3 19 c0 -8 11 -8 11 0 M16 6 a3 3 0 0 1 0 5.500 M16.500 14 c3 .500 4.500 2.500 4.500 5",
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
export const typeIcon = (type?: string): IconName =>
  type === "grass" || type === "fire" || type === "water" ? type : "normal";
