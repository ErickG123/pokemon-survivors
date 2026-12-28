import { regions } from "./world-graph";
import { campaignMissions, endgameChallenges } from "./campaign";
import type { EncounterMode, Habitat } from "./encounters";

/** Mundos que podem ser jogados, na ordem da interface. `flag` é a única condição de acesso, no solo e no coop. */
export type PlayableWorld = { file: string; layout: string; risk: 1 | 2 | 3 | 4 | 5; seed: number; biome: Habitat | "base"; flag?: string };
export const playableWorlds: PlayableWorld[] = [
  { file: "forest", layout: "forest", risk: 1, seed: 12345, biome: "forest" },
  { file: "forest-12346", layout: "canopy", risk: 2, seed: 12346, biome: "forest" },
  { file: "forest-12347", layout: "autumn", risk: 2, seed: 12347, biome: "forest" },
  { file: "coast", layout: "coast", risk: 3, seed: 23456, biome: "coast" },
  { file: "base-ambar", layout: "base", risk: 1, seed: 10001, biome: "base" },
  { file: "caldera", layout: "caldera", risk: 4, seed: 34567, biome: "caldera", flag: "ch3_cleared" },
  { file: "observatory", layout: "observatory", risk: 5, seed: 45678, biome: "observatory", flag: "ch4_cleared" },
];
const seedOf = (regionId: string) => regions.find((r) => r.id === regionId)?.seed;
export const worldOfRegion = (regionId: string) => playableWorlds.findIndex((w) => w.seed === seedOf(regionId));

export type RunFacts = { seed: number; contract: string; mode?: string };
/** Por que esta combinação não cumpre a missão; vazio quando cumpre. Usada pela tela, pelo núcleo e pelo servidor. */
export function missionProblem(id: string, run: RunFacts, flags: string[]): string | undefined {
  const m = campaignMissions.find((x) => x.id === id);
  if (!m) return "Missão desconhecida";
  if (m.requiresFlag && !flags.includes(m.requiresFlag)) return "Capítulo ainda bloqueado";
  if ((run.mode || "expedition") !== "expedition") return "A missão exige o modo Expedição";
  if (run.contract !== m.contract) return "A missão exige outro contrato";
  if (run.seed !== seedOf(m.regionId)) return "A missão exige outra região";
}
export const challengeOf = (run: RunFacts, flags: string[]) =>
  endgameChallenges.find((c) => c.mode === run.mode && flags.includes(c.requiresFlag) && seedOf(c.regionId) === run.seed);

/** A Base Âmbar é segura: sem fauna nem guardiões, modos de combate ali não teriam inimigo e dariam vitória de graça. */
export function modeProblem(biome: string | undefined, mode = "expedition", contract = "research"): string | undefined {
  if (biome === "base" && mode !== "training" && (mode !== "expedition" || contract !== "research")) return "A Base Âmbar não tem combate: escolha Pesquisa ou Treino";
}

/** Modos com fim e recompensa definidos para grupo. Treino e Sem fim continuam só no jogo local. */
export const coopModes: EncounterMode[] = ["expedition", "survivors", "bossrush"];
export type SessionSetup = { world: string; mode: EncounterMode; contract: "research" | "defense"; missionId?: string };
export const defaultSetup: SessionSetup = { world: "forest", mode: "expedition", contract: "research" };
export function setupProblem(s: SessionSetup, flags: string[]): string | undefined {
  const w = playableWorlds.find((x) => x.file === s.world);
  if (!w) return "Região desconhecida";
  if (w.flag && !flags.includes(w.flag)) return "Região ainda bloqueada para o anfitrião";
  if (!coopModes.includes(s.mode)) return "Modo indisponível em cooperação";
  if (!["research", "defense"].includes(s.contract)) return "Contrato desconhecido";
  const quiet = modeProblem(w.biome, s.mode, s.contract);
  if (quiet) return quiet;
  if (s.missionId) return missionProblem(s.missionId, { seed: w.seed, contract: s.contract, mode: s.mode }, flags);
}

/** Relatórios de habitat: custo em pesquisa por bioma. */
export const reportCost: Record<Habitat, number> = { forest: 30, coast: 45, caldera: 60, observatory: 75 };
