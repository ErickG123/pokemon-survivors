/** Conquistas: cada uma lê um fato do progresso. A recompensa é resgatada uma única vez. */
export type Metric =
  | "extractions" | "seen" | "registered" | "studied" | "captures" | "evolutions" | "defeated" | "elites" | "evades" | "caches" | "nodes" | "catches"
  | "consumed" | "purchases" | "coopWins" | "ventures" | "chapters" | "reports" | "events";
export type AchievementDefinition = {
  id: string;
  title: string;
  description: string;
  category: "Descoberta" | "Criaturas" | "Combate" | "Exploração" | "Base" | "Cooperação";
  metric: Metric;
  target: number;
  reward: { credits?: number; research?: number; items?: Record<string, number> };
  /** Some do quadro até ser conquistada. */
  secret?: boolean;
};
const a = (id: string, title: string, description: string, category: AchievementDefinition["category"], metric: Metric, target: number, reward: AchievementDefinition["reward"], secret = false): AchievementDefinition => ({ id, title, description, category, metric, target, reward, ...(secret ? { secret } : {}) });
export const achievementsCatalog: AchievementDefinition[] = [
  a("first_expedition", "Primeira Extração", "Conclua uma expedição e volte pelo círculo.", "Exploração", "extractions", 1, { credits: 10 }),
  a("extract_15", "Pernas de Trilheiro", "Conclua 15 expedições.", "Exploração", "extractions", 15, { credits: 40, items: { sitrus_berry: 2 } }),
  a("seen_10", "Olhos Abertos", "Aviste 10 espécies em campo.", "Descoberta", "seen", 10, { research: 20 }),
  a("seen_40", "Observador de Campo", "Aviste 40 espécies em campo.", "Descoberta", "seen", 40, { research: 60 }),
  a("seen_120", "Mil Anotações", "Aviste 120 espécies em campo.", "Descoberta", "seen", 120, { research: 160, items: { star_shard: 1 } }),
  a("collector_5", "Atlas em Expansão", "Registre 5 espécies.", "Descoberta", "registered", 5, { credits: 20 }),
  a("collector_15", "Caderno Cheio", "Registre 15 espécies.", "Descoberta", "registered", 15, { credits: 50, items: { capture_orb_plus: 3 } }),
  a("collector_40", "Curadoria", "Registre 40 espécies.", "Descoberta", "registered", 40, { credits: 120, items: { lineage_crystal: 1 } }),
  a("collector_100", "Enciclopédia Viva", "Registre 100 espécies.", "Descoberta", "registered", 100, { credits: 300, items: { old_seal: 1 } }),
  a("studied_5", "Leitura Atenta", "Conclua o estudo de 5 espécies.", "Descoberta", "studied", 5, { credits: 30 }),
  a("first_capture", "Registro Vivo", "Capture um selvagem e extraia com ele.", "Criaturas", "captures", 1, { items: { capture_orb_plus: 1 } }),
  a("captures_25", "Mão Firme", "Extraia com 25 capturas.", "Criaturas", "captures", 25, { credits: 60, items: { capture_orb_plus: 3 } }),
  a("evolve_1", "Nova Forma", "Extraia depois de uma evolução em campo.", "Criaturas", "evolutions", 1, { research: 20 }),
  a("evolve_12", "Linhagem", "Extraia com 12 evoluções em campo.", "Criaturas", "evolutions", 12, { items: { lineage_crystal: 1 } }),
  a("defeat_25", "Trilha Aberta", "Vença 25 selvagens.", "Combate", "defeated", 25, { credits: 20 }),
  a("defeat_200", "Veterano", "Vença 200 selvagens.", "Combate", "defeated", 200, { credits: 90, items: { focus_tonic: 2 } }),
  a("elite_3", "Quebra-Guarda", "Vença 3 guardiões.", "Combate", "elites", 3, { items: { shell_tonic: 2 } }),
  a("elite_15", "Terror das Ruínas", "Vença 15 guardiões.", "Combate", "elites", 15, { credits: 120, items: { star_shard: 1 } }),
  a("evade_20", "Por um Triz", "Atravesse 20 golpes esquivando.", "Combate", "evades", 20, { items: { swift_tonic: 2 } }),
  a("cache_10", "Faro de Baú", "Abra 10 baús.", "Exploração", "caches", 10, { credits: 50 }),
  a("nodes_20", "Mãos na Terra", "Colha 20 frutas, ervas ou minérios.", "Exploração", "nodes", 20, { items: { moss_infusion: 2, oran_berry: 3 } }),
  a("fish_5", "Paciência de Cais", "Fisgue 5 vezes.", "Exploração", "catches", 5, { items: { pearl_shell: 2 } }),
  a("venture_1", "Além da Trilha", "Conclua uma incursão.", "Exploração", "ventures", 1, { research: 40 }),
  a("venture_10", "Rotas Esquecidas", "Conclua 10 incursões.", "Exploração", "ventures", 10, { credits: 150, items: { lineage_crystal: 1 } }),
  a("campaign_ch1", "Guardião da Clareira", "Conclua o Capítulo 1.", "Exploração", "chapters", 1, { credits: 15 }),
  a("campaign_complete", "Mestre do Observatório", "Conclua os 5 capítulos.", "Exploração", "chapters", 5, { credits: 150, items: { lineage_crystal: 1 } }),
  a("buy_5", "Freguês", "Faça 5 compras no posto.", "Base", "purchases", 5, { credits: 15 }),
  a("consume_10", "Bem Preparado", "Use 10 itens em campo com efeito.", "Base", "consumed", 10, { items: { oran_berry: 3 } }),
  a("reports_3", "Mapa de Hábitos", "Conclua 3 relatórios de habitat.", "Base", "reports", 3, { credits: 60 }),
  a("coop_1", "Boa Companhia", "Extraia em uma sessão cooperativa.", "Cooperação", "coopWins", 1, { credits: 30 }),
  a("coop_10", "Divisão Unida", "Extraia em 10 sessões cooperativas.", "Cooperação", "coopWins", 10, { credits: 120, items: { star_shard: 1 } }),
  a("event_1", "Testemunha", "Resolva um encontro que o atlas não explica.", "Descoberta", "events", 1, { items: { star_shard: 1, veil_essence: 3 } }, true),
];
export const achievement = (id: string) => achievementsCatalog.find((x) => x.id === id);
