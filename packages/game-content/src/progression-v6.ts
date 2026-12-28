import { species } from "./index";
import { familyOf, technique } from "./moves";

export type CombatArchetype = "striker" | "ranged" | "tank" | "support" | "mobility";

const archetypes: Record<number, CombatArchetype> = { 906: "mobility", 909: "ranged", 912: "striker", 900: "tank", 930: "support" };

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
    rewardLabel: "Selo do Atlas",
  },
  {
    id: "campaign_ch1",
    title: "Guardião da Clareira",
    description: "Conclua o Capítulo 1 da campanha na Floresta de Âmbar.",
    rewardLabel: "Selo da Clareira",
  },
  {
    id: "campaign_complete",
    title: "Mestre do Observatório",
    description: "Conclua os 5 capítulos do arco inicial.",
    rewardLabel: "Desafios liberados",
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
  /** Ticks entre a intenção e o golpe básico. */
  basicWindup: number;
  /** Golpe básico à distância voa; os demais acertam de perto. */
  basicShot?: number;
};

const archetypeProfiles: Record<CombatArchetype, Omit<AttackProfile, "archetype">> = {
  ranged: { basicRange: 5.2, autoRange: 6.4, basicCooldown: 0.48, basicPower: 12, basicWindup: 5, basicShot: 22 },
  support: { basicRange: 4.6, autoRange: 5.8, basicCooldown: 0.46, basicPower: 11, basicWindup: 5, basicShot: 20 },
  striker: { basicRange: 4.2, autoRange: 5.4, basicCooldown: 0.42, basicPower: 12, basicWindup: 4 },
  mobility: { basicRange: 3.8, autoRange: 5.0, basicCooldown: 0.38, basicPower: 11, basicWindup: 3 },
  tank: { basicRange: 3.2, autoRange: 3.8, basicCooldown: 0.52, basicPower: 15, basicWindup: 6 },
};

export function getAttackProfile(id: number): AttackProfile {
  const archetype = archetypes[familyOf(id)] || "striker";
  return { archetype, ...archetypeProfiles[archetype] };
}

export function estimateSpeciesBalance(attackerId: number, defenderId: number) {
  const atkSp = species(attackerId);
  const defSp = species(defenderId);
  const move = technique(attackerId);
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
  return { hitDamage, dps, ttkSeconds, archetype: getAttackProfile(attackerId).archetype, moveName: move.name };
}
