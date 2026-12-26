export type RegionKind = "safe" | "route" | "expedition" | "interior" | "special";

export type RegionPortal = {
  id: string;
  targetRegionId: string;
  label: string;
  at: { x: number; z: number };
  requiresFlag?: string;
};

export type RegionPoi = {
  id: string;
  name: string;
  kind: "clinic" | "shop" | "training" | "research" | "ruin" | "portal" | "boss";
  at: { x: number; z: number };
  serviceId?: string;
};

export type RegionDefinition = {
  id: string;
  name: string;
  biome: "forest" | "coast" | "caldera" | "observatory";
  kind: RegionKind;
  chapter: number;
  seed: number;
  worldFile: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  description: string;
  unlockFlag?: string;
  portals: RegionPortal[];
  pois: RegionPoi[];
};

export const WORLD_CONTENT_VERSION = 2;

export const regions: RegionDefinition[] = [
  {
    id: "base-ambar",
    name: "Base Âmbar",
    biome: "forest",
    kind: "safe",
    chapter: 1,
    seed: 10001,
    worldFile: "base-ambar",
    difficulty: 1,
    description: "Centro de pesquisa seguro com clínica, suprimentos, treino e portal de campo.",
    portals: [
      { id: "to-forest", targetRegionId: "forest-01", label: "Trilha da Floresta", at: { x: -3, z: -30 } },
    ],
    pois: [
      { id: "clinic-desk", name: "Clínica de Campo", kind: "clinic", at: { x: -12, z: 4 }, serviceId: "clinic" },
      { id: "shop-desk", name: "Posto de Suprimentos", kind: "shop", at: { x: 10, z: 4 }, serviceId: "shop" },
      { id: "training-pad", name: "Arena de Treino", kind: "training", at: { x: -12, z: -12 }, serviceId: "training" },
    ],
  },
  {
    id: "forest-01",
    name: "Floresta de Âmbar",
    biome: "forest",
    kind: "expedition",
    chapter: 1,
    seed: 12345,
    worldFile: "forest",
    difficulty: 1,
    description: "Clareiras e trilhas antigas com fauna silvestre e ruínas de pesquisa.",
    portals: [
      { id: "to-base", targetRegionId: "base-ambar", label: "Retornar à Base Âmbar", at: { x: -3, z: 30 } },
      { id: "to-coast", targetRegionId: "coast-01", label: "Rota do Porto", at: { x: 16, z: -12 }, requiresFlag: "ch2_cleared" },
    ],
    pois: [
      { id: "forest-ruin", name: "Ruína do Sudoeste", kind: "ruin", at: { x: 2, z: -15 } },
    ],
  },
  {
    id: "forest-north",
    name: "Bosque das Copas · Norte",
    biome: "forest",
    kind: "route",
    chapter: 2,
    seed: 12346,
    worldFile: "forest-12346",
    difficulty: 2,
    description: "Setor denso ao norte do bosque com trilhas estreitas e encontros raros.",
    unlockFlag: "ch1_cleared",
    portals: [
      { id: "to-forest-main", targetRegionId: "forest-01", label: "Trilha Principal", at: { x: -3, z: 30 } },
    ],
    pois: [
      { id: "north-grove", name: "Clareira das Copas", kind: "research", at: { x: 2, z: -15 } },
    ],
  },
  {
    id: "coast-01",
    name: "Porto das Marés",
    biome: "coast",
    kind: "expedition",
    chapter: 3,
    seed: 23456,
    worldFile: "coast",
    difficulty: 3,
    description: "Enseada costeira com lagoa rasa, rochedos e fauna adaptada à maresia.",
    unlockFlag: "ch2_cleared",
    portals: [
      { id: "to-forest-from-coast", targetRegionId: "forest-01", label: "Voltar ao Bosque", at: { x: -3, z: 30 } },
      { id: "to-caldera", targetRegionId: "caldera-01", label: "Trilha da Caldeira", at: { x: -3, z: -30 }, requiresFlag: "ch3_cleared" },
    ],
    pois: [
      { id: "tide-shrine", name: "Marco da Enseada", kind: "research", at: { x: 2, z: -15 } },
    ],
  },
  {
    id: "caldera-01",
    name: "Vila da Caldeira",
    biome: "caldera",
    kind: "expedition",
    chapter: 4,
    seed: 34567,
    worldFile: "caldera",
    difficulty: 4,
    description: "Terreno vulcânico com fendas térmicas, rochas escuras e guardiões de elite.",
    unlockFlag: "ch3_cleared",
    portals: [
      { id: "to-coast-from-caldera", targetRegionId: "coast-01", label: "Descer ao Porto", at: { x: -3, z: 30 } },
      { id: "to-observatory", targetRegionId: "observatory-01", label: "Subida do Observatório", at: { x: -3, z: -30 }, requiresFlag: "ch4_cleared" },
    ],
    pois: [
      { id: "caldera-vent", name: "Fenda Térmica", kind: "boss", at: { x: 2, z: -15 } },
    ],
  },
  {
    id: "observatory-01",
    name: "Observatório Esquecido",
    biome: "observatory",
    kind: "special",
    chapter: 5,
    seed: 45678,
    worldFile: "observatory",
    difficulty: 5,
    description: "Ruínas de altitude com pilares antigos e o guardião final da expedição.",
    unlockFlag: "ch4_cleared",
    portals: [
      { id: "to-caldera-from-obs", targetRegionId: "caldera-01", label: "Retornar à Caldeira", at: { x: -3, z: 30 } },
    ],
    pois: [
      { id: "observatory-altar", name: "Altar do Observatório", kind: "boss", at: { x: 2, z: -15 } },
    ],
  },
];

export function isRegionUnlocked(region: RegionDefinition, flags: string[]): boolean {
  return !region.unlockFlag || flags.includes(region.unlockFlag);
}

export function validateWorldGraph(list = regions): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const r of list) {
    if (ids.has(r.id)) errors.push(`ID duplicado: ${r.id}`);
    ids.add(r.id);
  }
  for (const r of list) {
    for (const p of r.portals) {
      if (!ids.has(p.targetRegionId)) {
        errors.push(`${r.id}: portal ${p.id} aponta para região inexistente ${p.targetRegionId}`);
      }
    }
  }
  // BFS reachability from base-ambar
  const visited = new Set<string>(["base-ambar"]);
  const queue = ["base-ambar"];
  while (queue.length) {
    const nextId = queue.shift()!;
    const cur = list.find((r) => r.id === nextId);
    if (!cur) continue;
    for (const p of cur.portals) {
      if (!visited.has(p.targetRegionId)) {
        visited.add(p.targetRegionId);
        queue.push(p.targetRegionId);
      }
    }
  }
  for (const r of list) {
    if (!visited.has(r.id) && r.kind !== "route") {
      errors.push(`Região inalcançável a partir da base: ${r.id}`);
    }
  }
  return errors;
}
