import { species } from "./index";

export type CombatArchetype = "striker" | "ranged" | "tank" | "support" | "mobility";

export type LearnsetMove = {
  level: number;
  moveId: string;
  name: string;
  type: string;
  category: "physical" | "special";
  power: number;
  range: number;
  cooldown: number;
};

export type CombatProfile = {
  speciesId: number;
  archetype: CombatArchetype;
  passiveTitle: string;
  passiveEffect: string;
  learnset: LearnsetMove[];
};

export const combatProfiles: Record<number, CombatProfile> = {
  906: {
    speciesId: 906,
    archetype: "mobility",
    passiveTitle: "Passo Ágil",
    passiveEffect: "Bônus de mobilidade e alcance em área de folha.",
    learnset: [
      { level: 1, moveId: "folhagem", name: "Folhagem", type: "grass", category: "special", power: 22, range: 7, cooldown: 1.4 },
      { level: 3, moveId: "garra-verde", name: "Garra Verde", type: "grass", category: "physical", power: 26, range: 4.5, cooldown: 1.2 },
    ],
  },
  909: {
    speciesId: 909,
    archetype: "ranged",
    passiveTitle: "Chama Persistente",
    passiveEffect: "Técnicas de fogo podem aplicar queimadura contínua.",
    learnset: [
      { level: 1, moveId: "brasa", name: "Brasa", type: "fire", category: "special", power: 24, range: 9, cooldown: 1.7 },
      { level: 3, moveId: "onda-calor", name: "Onda de Calor", type: "fire", category: "special", power: 30, range: 8, cooldown: 2.1 },
    ],
  },
  912: {
    speciesId: 912,
    archetype: "striker",
    passiveTitle: "Cadência Fluida",
    passiveEffect: "Recarga reduzida em técnicas aquáticas com lentidão.",
    learnset: [
      { level: 1, moveId: "jato-agua", name: "Jato d’água", type: "water", category: "special", power: 20, range: 8, cooldown: 1.1 },
      { level: 3, moveId: "impulso-mare", name: "Impulso Maré", type: "water", category: "physical", power: 25, range: 6, cooldown: 1.4 },
    ],
  },
  900: {
    speciesId: 900,
    archetype: "tank",
    passiveTitle: "Carapaça de Guardião",
    passiveEffect: "Alta resistência física e fúria abaixo de 50% de HP.",
    learnset: [
      { level: 1, moveId: "talho-pedra", name: "Talho de Pedra", type: "normal", category: "physical", power: 28, range: 4.5, cooldown: 1.6 },
    ],
  },
  930: {
    speciesId: 930,
    archetype: "support",
    passiveTitle: "Ramo Sereno",
    passiveEffect: "Ataques estáveis de média distância com controle de grupo.",
    learnset: [
      { level: 1, moveId: "investida", name: "Investida", type: "normal", category: "physical", power: 18, range: 6, cooldown: 1.5 },
    ],
  },
};

export type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  rewardLabel: string;
};

export const achievementsCatalog: AchievementDefinition[] = [
  {
    id: "first_expedition",
    title: "Primeira Extração",
    description: "Conclua uma expedição válida com retorno ao círculo.",
    rewardLabel: "Marco de Campo",
  },
  {
    id: "first_capture",
    title: "Registro Vivo",
    description: "Capture seu primeiro Pokémon selvagem e consolide na extração.",
    rewardLabel: "Selo de Pesquisa",
  },
  {
    id: "collector_5",
    title: "Atlas em Expansão",
    description: "Acumule 5 ou mais espécies consolidadas na coleção.",
    rewardLabel: "Título Pesquisador",
  },
  {
    id: "campaign_ch1",
    title: "Guardião da Clareira",
    description: "Conclua o Capítulo 1 da campanha na Floresta de Âmbar.",
    rewardLabel: "Acesso ao Bosque Norte",
  },
  {
    id: "campaign_complete",
    title: "Mestre do Observatório",
    description: "Conclua os 5 capítulos do arco inicial.",
    rewardLabel: "Desbloqueio Pós-Campanha",
  },
];

export const dodgeProfile = {
  durationTicks: 12,
  durationSeconds: 0.2,
  speed: 16,
  invulnerableSeconds: 0.35,
  cooldownSeconds: 2,
} as const;

export type AttackProfile = {
  archetype: CombatArchetype;
  basicRange: number;
  autoRange: number;
  basicCooldown: number;
  basicPower: number;
};

const archetypeProfiles: Record<CombatArchetype, Omit<AttackProfile, "archetype">> = {
  ranged: { basicRange: 5.2, autoRange: 6.4, basicCooldown: 0.48, basicPower: 12 },
  support: { basicRange: 4.6, autoRange: 5.8, basicCooldown: 0.46, basicPower: 11 },
  striker: { basicRange: 4.2, autoRange: 5.4, basicCooldown: 0.42, basicPower: 12 },
  mobility: { basicRange: 3.8, autoRange: 5.0, basicCooldown: 0.38, basicPower: 11 },
  tank: { basicRange: 3.2, autoRange: 3.8, basicCooldown: 0.52, basicPower: 15 },
};

const evoBaseMap: Record<number, number> = {
  907: 906,
  908: 906,
  910: 909,
  911: 909,
  913: 912,
  914: 912,
};

export function getCombatProfile(id: number): CombatProfile {
  const resolvedId = combatProfiles[id] ? id : evoBaseMap[id] ?? id;
  return (
    combatProfiles[resolvedId] || {
      speciesId: id,
      archetype: "striker",
      passiveTitle: "Adaptação de Campo",
      passiveEffect: "Desempenho equilibrado em expedições.",
      learnset: combatProfiles[930].learnset,
    }
  );
}

export function getAttackProfile(id: number): AttackProfile {
  const prof = getCombatProfile(id);
  return {
    archetype: prof.archetype,
    ...archetypeProfiles[prof.archetype],
  };
}

export function estimateSpeciesBalance(attackerId: number, defenderId: number) {
  const atkSp = species(attackerId);
  const defSp = species(defenderId);
  const prof = getCombatProfile(attackerId);
  const move = prof.learnset[0];
  const atk =
    move.category === "special"
      ? atkSp?.stats["special-attack"] || 55
      : atkSp?.stats.attack || 55;
  const def =
    move.category === "special"
      ? defSp?.stats["special-defense"] || 50
      : defSp?.stats.defense || 50;
  const hitDamage = Math.max(1, Math.round(move.power * (0.55 + atk / (atk + def + 25))));
  const dps = Number((hitDamage / move.cooldown).toFixed(1));
  const targetHp = (defSp?.stats.hp || 70) * 1.4;
  const ttkSeconds = Number((targetHp / Math.max(1, dps)).toFixed(1));
  return { hitDamage, dps, ttkSeconds, archetype: prof.archetype, moveName: move.name };
}
