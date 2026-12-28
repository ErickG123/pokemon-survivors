import { familyOf } from "./moves";
import { playableWorlds } from "./worlds";

/** Como cada espécie luta quando é selvagem. Tempos em segundos, distâncias em metros. */
export type FoeProfile = {
  style: "brawler" | "archer" | "charger" | "guardian";
  type: string;
  damage: number;
  speed: number;
  /** Raio do golpe corpo a corpo, ou distância em que atira ou investe. */
  reach: number;
  windup: number;
  cooldown: number;
};
const profiles: Record<number, FoeProfile> = {
  930: { style: "brawler", type: "normal", damage: 8, speed: 2.5, reach: 2.1, windup: 0.65, cooldown: 1.4 },
  906: { style: "charger", type: "grass", damage: 9, speed: 2.9, reach: 5, windup: 0.7, cooldown: 2.4 },
  909: { style: "archer", type: "fire", damage: 9, speed: 2.1, reach: 7, windup: 0.85, cooldown: 2.6 },
  912: { style: "brawler", type: "water", damage: 7, speed: 3.1, reach: 1.9, windup: 0.5, cooldown: 1.1 },
};
const guardian: FoeProfile = { style: "guardian", type: "normal", damage: 16, speed: 2.2, reach: 2.1, windup: 0.65, cooldown: 1.4 };
export const foeOf = (species: number, boss = false): FoeProfile => (boss ? guardian : profiles[familyOf(species)] || profiles[930]);

/** O risco mostrado na região é o mesmo que endurece os selvagens. */
export const riskOf = (layout?: string) => playableWorlds.find((w) => w.layout === layout)?.risk || 1;
export const foeScale = (risk: number) => ({ hp: 1 + 0.25 * (risk - 1), damage: 1 + 0.12 * (risk - 1) });
