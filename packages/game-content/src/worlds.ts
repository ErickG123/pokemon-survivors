import { regions } from "./world-graph";
import { campaignMissions, endgameChallenges } from "./campaign";
import { placeVenture, requirementText, venture } from "./ventures";
import type { EncounterMode, Habitat } from "./encounters";

export type WorldBiome = Habitat | "base" | "veil" | "echo" | "ember" | "wind" | "tide" | "horizon";
export type PlayableWorld = { file: string; layout: string; risk: 1 | 2 | 3 | 4 | 5; seed: number; biome: WorldBiome; flags: string[] };
const world = (file: string, layout: string, risk: PlayableWorld["risk"], seed: number, biome: WorldBiome): PlayableWorld => {
  // A condição de acesso mora no grafo de regiões; a Trilha Sul não está nele e é livre.
  const r = regions.find((x) => x.seed === seed);
  return { file, layout, risk, seed, biome, flags: [r?.unlockFlag, ...(r?.alsoRequires || [])].filter((f): f is string => !!f) };
};
/** Mundos que podem ser jogados, na ordem da interface. `flags` é a única condição de acesso, no solo e no coop. */
export const playableWorlds: PlayableWorld[] = [
  world("forest", "forest", 1, 12345, "forest"),
  world("forest-12346", "canopy", 2, 12346, "forest"),
  world("forest-12347", "autumn", 2, 12347, "forest"),
  world("coast", "coast", 3, 23456, "coast"),
  world("base-ambar", "base", 1, 10001, "base"),
  world("caldera", "caldera", 4, 34567, "caldera"),
  world("observatory", "observatory", 5, 45678, "observatory"),
  world("memorial", "memorial", 2, 20001, "memorial"),
  world("veil", "veil", 3, 30001, "veil"),
  world("echo", "echo", 4, 40001, "echo"),
  world("tide", "tide", 4, 50001, "tide"),
  world("ember", "ember", 4, 60001, "ember"),
  world("wind", "wind", 4, 70001, "wind"),
  world("horizon", "horizon", 5, 80001, "horizon"),
];
export const worldByLayout = (layout?: string) => playableWorlds.find((w) => w.layout === layout);
/** Primeira condição que falta para entrar; vazio quando a região está aberta. */
export const missingFlag = (w: Pick<PlayableWorld, "flags">, flags: string[]) => w.flags.find((f) => !flags.includes(f));
export function regionProblem(w: PlayableWorld | undefined, flags: string[]): string | undefined {
  if (!w) return "Região desconhecida";
  const missing = missingFlag(w, flags);
  if (missing) return `Região bloqueada. ${requirementText(missing)}`;
}
/** Evento: exige os marcos e o mundo certos. O custo é conferido por quem guarda o estoque. */
export function ventureProblem(id: string, file: string, flags: string[], coop = false): string | undefined {
  const v = venture(id);
  if (!v) return "Evento desconhecido";
  const missing = v.requires.find((f) => !flags.includes(f));
  if (missing) return requirementText(missing);
  if (v.world !== file) return "O evento acontece em outra região";
  if (coop && !v.coop) return "Este encontro é individual";
}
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
  if (["memorial", "veil", "echo", "tide", "ember", "wind", "horizon"].includes(biome || "") && (mode !== "expedition" || contract !== "research")) return "Incursões aceitam só Expedição com Pesquisa";
  if (biome === "base" && mode !== "training" && (mode !== "expedition" || contract !== "research")) return "A Base Âmbar não tem combate: escolha Pesquisa ou Treino";
}

/** Modos com fim e recompensa definidos para grupo. Treino e Sem fim continuam só no jogo local. */
export const coopModes: EncounterMode[] = ["expedition", "survivors", "bossrush"];
export type SessionSetup = { world: string; mode: EncounterMode; contract: "research" | "defense"; missionId?: string; /** Evento chamado pelo anfitrião. */ eventId?: string };
export const defaultSetup: SessionSetup = { world: "forest", mode: "expedition", contract: "research" };
export function setupProblem(s: SessionSetup, flags: string[]): string | undefined {
  const w = playableWorlds.find((x) => x.file === s.world),
    closed = regionProblem(w, flags);
  if (!w || closed) return closed;
  if (!coopModes.includes(s.mode)) return "Modo indisponível em cooperação";
  if (!["research", "defense"].includes(s.contract)) return "Contrato desconhecido";
  const quiet = modeProblem(w.biome, s.mode, s.contract);
  if (quiet) return quiet;
  if (s.eventId) return s.missionId ? "Evento e missão não se misturam" : ventureProblem(s.eventId, s.world, flags, true);
  if (s.missionId) return missionProblem(s.missionId, { seed: w.seed, contract: s.contract, mode: s.mode }, flags);
}

/** Incursão que a partida executa: a do lugar, ou o evento escolhido. */
export const ventureFor = (file: string | undefined, eventId?: string) => (eventId ? venture(eventId) : file ? placeVenture(file) : undefined);

/** Relatórios de habitat: custo em pesquisa por bioma. */
export const reportCost: Record<Habitat, number> = { forest: 30, coast: 45, caldera: 60, observatory: 75, memorial: 45 };
