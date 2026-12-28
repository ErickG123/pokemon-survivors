export type MissionDefinition = {
  id: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  title: string;
  summary: string;
  kind: "main" | "side";
  regionId: string;
  contract: "research" | "defense";
  requiresFlag?: string;
  grantFlag: string;
  bonusCredits: number;
  bonusResearch: number;
  npcId: string;
  /** A relíquia só responde depois que o guardião cai. */
  guarded?: boolean;
};

export type NpcDefinition = {
  id: string;
  name: string;
  role: string;
  regionId: string;
  greeting: string;
  lines: { text: string; requiresFlag?: string }[];
  service?: "clinic" | "shop" | "training";
};

export type SupplyId = "capture_orb_plus" | "field_kit" | "research_tonic" | "clinic_prep";
export type ShopItem = {
  id: SupplyId;
  name: string;
  description: string;
  cost: number;
  /** Quanto cabe no estoque da base, venha da loja ou de coleta. */
  stockMax: number;
  /** Quanto pode sair em uma expedição. O que sai é gasto na partida. */
  carryMax: number;
  /** Serviço da clínica: não é vendido no posto nem revendido. */
  service?: "clinic";
};

export type EndgameChallenge = {
  id: string;
  title: string;
  description: string;
  regionId: string;
  mode: "survivors" | "endless" | "bossrush";
  requiresFlag: string;
  bonusCredits: number;
};

export const shopCatalog: ShopItem[] = [
  {
    id: "capture_orb_plus",
    name: "Esfera de Campo+",
    description: "Cada uma levada soma 2 esferas de captura à saída.",
    cost: 15,
    stockMax: 99,
    carryMax: 5,
  },
  {
    id: "field_kit",
    name: "Kit de Primeiros Socorros",
    description: "Cada um levado soma 15 de vida máxima à equipe na saída.",
    cost: 25,
    stockMax: 99,
    carryMax: 3,
  },
  {
    id: "research_tonic",
    name: "Tônico de Pesquisa",
    description: "Levado na saída, soma 20% à pesquisa se a equipe extrair.",
    cost: 30,
    stockMax: 99,
    carryMax: 1,
  },
  {
    id: "clinic_prep",
    name: "Preparo clínico",
    description: "Na próxima saída, o primeiro da equipe a cair se levanta com 40% da vida.",
    cost: 10,
    stockMax: 1,
    carryMax: 1,
    service: "clinic",
  },
];
export const supply = (id: string) => shopCatalog.find((i) => i.id === id);

export const npcs: NpcDefinition[] = [
  {
    id: "npc-helena",
    name: "Dra. Helena",
    role: "Coordenadora da Base Âmbar",
    regionId: "base-ambar",
    greeting: "Bem-vindo à Base Âmbar. Cada expedição validada amplia nosso mapa de campo.",
    lines: [
      { text: "Comece investigando o sinal na Floresta de Âmbar e extraia no círculo dourado." },
      { text: "Excelente registro! O Bosque das Copas ao norte já está mapeado.", requiresFlag: "ch1_cleared" },
      { text: "Com o Observatório pacificado, os desafios avançados estão liberados.", requiresFlag: "ch5_cleared" },
    ],
  },
  {
    id: "npc-caio",
    name: "Enfermeiro Caio",
    role: "Clínica de Campo",
    regionId: "base-ambar",
    greeting: "Toda saída já começa com a equipe em plena vida. O que faço aqui é o preparo para o pior momento.",
    lines: [
      { text: "Com o preparo clínico, quem cair primeiro se levanta uma vez." },
    ],
    service: "clinic",
  },
  {
    id: "npc-marta",
    name: "Marta",
    role: "Posto de Suprimentos",
    regionId: "base-ambar",
    greeting: "Troque créditos de expedição por esferas extras e kits de campo.",
    lines: [
      { text: "Escolha o que levar antes de sair. O que vai na mochila é gasto na partida; o resto fica guardado." },
    ],
    service: "shop",
  },
  {
    id: "npc-lucas",
    name: "Guia Lucas",
    role: "Roteirista de Porto das Marés",
    regionId: "coast-01",
    greeting: "As correntes da enseada mudam conforme o clima. Observe as rochas costeiras.",
    lines: [
      { text: "Complete a pesquisa costeira para abrir o caminho até a Vila da Caldeira." },
    ],
  },
];

export const campaignMissions: MissionDefinition[] = [
  {
    id: "m1-base-sinal",
    chapter: 1,
    title: "Cap. 1 · Sinal na Clareira",
    summary: "Investigue a ruína da Floresta de Âmbar e extraia com os dados.",
    kind: "main",
    regionId: "forest-01",
    contract: "research",
    grantFlag: "ch1_cleared",
    bonusCredits: 25,
    bonusResearch: 30,
    npcId: "npc-helena",
  },
  {
    id: "m2-bosque-copas",
    chapter: 2,
    title: "Cap. 2 · Bosque das Copas",
    summary: "Controle os selvagens agressivos na trilha norte e garanta a passagem costeira.",
    kind: "main",
    regionId: "forest-north",
    contract: "defense",
    requiresFlag: "ch1_cleared",
    grantFlag: "ch2_cleared",
    bonusCredits: 40,
    bonusResearch: 45,
    npcId: "npc-helena",
  },
  {
    id: "m3-porto-mares",
    chapter: 3,
    title: "Cap. 3 · Porto das Marés",
    summary: "Mapeie o marco da enseada em Porto das Marés e extraia sob proteção.",
    kind: "main",
    regionId: "coast-01",
    contract: "research",
    requiresFlag: "ch2_cleared",
    grantFlag: "ch3_cleared",
    bonusCredits: 55,
    bonusResearch: 60,
    npcId: "npc-lucas",
  },
  {
    id: "m4-vila-caldeira",
    chapter: 4,
    title: "Cap. 4 · Vila da Caldeira",
    summary: "Contenha a atividade térmica na Vila da Caldeira derrotando ameaças locais.",
    kind: "main",
    regionId: "caldera-01",
    contract: "defense",
    requiresFlag: "ch3_cleared",
    grantFlag: "ch4_cleared",
    bonusCredits: 75,
    bonusResearch: 80,
    npcId: "npc-helena",
  },
  {
    id: "m5-observatorio",
    chapter: 5,
    title: "Cap. 5 · Observatório Esquecido",
    summary: "Investigue o altar do Observatório Esquecido, supere o guardião e conclua o arco.",
    kind: "main",
    regionId: "observatory-01",
    contract: "research",
    requiresFlag: "ch4_cleared",
    grantFlag: "ch5_cleared",
    bonusCredits: 120,
    bonusResearch: 150,
    guarded: true,
    npcId: "npc-helena",
  },
];

export const endgameChallenges: EndgameChallenge[] = [
  {
    id: "eg-survivors-caldera",
    title: "Resistência Térmica (3 min)",
    description: "Sobreviva às hordas vulcânicas na Vila da Caldeira.",
    regionId: "caldera-01",
    mode: "survivors",
    requiresFlag: "ch5_cleared",
    bonusCredits: 60,
  },
  {
    id: "eg-bossrush-observatory",
    title: "Provação dos Guardiões",
    description: "Enfrente 3 ondas consecutivas de guardiões no Observatório.",
    regionId: "observatory-01",
    mode: "bossrush",
    requiresFlag: "ch5_cleared",
    bonusCredits: 90,
  },
];

export function availableMissions(flags: string[]): MissionDefinition[] {
  return campaignMissions.filter(
    (m) => !m.requiresFlag || flags.includes(m.requiresFlag),
  );
}

export function validateCampaignGraph(missions = campaignMissions): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  const granted = new Set<string>();
  for (const m of missions) {
    if (ids.has(m.id)) errors.push(`Missão duplicada: ${m.id}`);
    ids.add(m.id);
    if (m.requiresFlag && !granted.has(m.requiresFlag)) {
      errors.push(`Missão ${m.id} exige flag ainda não concedida: ${m.requiresFlag}`);
    }
    granted.add(m.grantFlag);
  }
  return errors;
}
