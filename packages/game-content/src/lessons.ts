export type LessonId =
  | "move"
  | "attack"
  | "dodge"
  | "skill"
  | "capture"
  | "swap"
  | "explore"
  | "extract"
  | "evolve"
  | "types"
  | "items"
  | "boss";

export type LessonDefinition = {
  id: LessonId;
  order: number;
  title: string;
  summary: string;
  hint: string;
  manualPageId: string;
  chapterUnlock: number;
};

export const lessons: LessonDefinition[] = [
  {
    id: "move",
    order: 1,
    title: "Movimento e Orientação",
    summary: "Desloque-se pelas trilhas e observe os limites do terreno.",
    hint: "Use as teclas de movimento para explorar a trilha principal.",
    manualPageId: "primeiros-passos",
    chapterUnlock: 1,
  },
  {
    id: "attack",
    order: 2,
    title: "Ataque Básico",
    summary: "Mire com o ponteiro e dispare golpes básicos para enfraquecer selvagens.",
    hint: "Clique no terreno na direção de um alvo para atacar.",
    manualPageId: "combate-tecnicas",
    chapterUnlock: 1,
  },
  {
    id: "dodge",
    order: 3,
    title: "Esquiva e Invulnerabilidade",
    summary: "Execute uma esquiva rápida para evitar ataques telegrafados.",
    hint: "Pressione Espaço para esquivar durante o combate.",
    manualPageId: "combate-tecnicas",
    chapterUnlock: 1,
  },
  {
    id: "skill",
    order: 4,
    title: "Técnicas e Recarga",
    summary: "Cada espécie possui uma técnica elemental própria com tempo de recarga.",
    hint: "Pressione 1 para ativar a técnica da espécie ativa.",
    manualPageId: "combate-tecnicas",
    chapterUnlock: 1,
  },
  {
    id: "capture",
    order: 5,
    title: "Captura em Campo",
    summary: "Enfraqueça um selvagem capturável e use a esfera de captura.",
    hint: "Reduza o HP de um selvagem e pressione R próximo a ele.",
    manualPageId: "captura-evolucao",
    chapterUnlock: 1,
  },
  {
    id: "swap",
    order: 6,
    title: "Equipe e Troca de Controle",
    summary: "Alterne entre membros da equipe mantendo posições e recargas.",
    hint: "Use Q ou E para trocar o Pokémon ativo.",
    manualPageId: "equipe-companheiros",
    chapterUnlock: 2,
  },
  {
    id: "explore",
    order: 7,
    title: "Mapa e Pontos de Interesse",
    summary: "Consulte o mapa de campo para localizar objetivos, trilhas e extração.",
    hint: "Pressione Tab para expandir o mapa de campo.",
    manualPageId: "regioes-biomas",
    chapterUnlock: 2,
  },
  {
    id: "extract",
    order: 8,
    title: "Contratos e Extração",
    summary: "Cumpra o contrato e permaneça no círculo de extração para consolidar ganhos.",
    hint: "Interaja com F no objetivo e depois no círculo de extração.",
    manualPageId: "expedicoes-contratos",
    chapterUnlock: 1,
  },
  {
    id: "evolve",
    order: 9,
    title: "XP e Evolução",
    summary: "Evoluções temporárias ocorrem em campo; treinamento permanente ocorre na base.",
    hint: "Treine um inicial na Coleção usando créditos de expedição.",
    manualPageId: "captura-evolucao",
    chapterUnlock: 2,
  },
  {
    id: "types",
    order: 10,
    title: "Tipos e Efetividade",
    summary: "Vantagens elementais aumentam o dano e aplicam estados como queimadura ou lentidão.",
    hint: "Combine tipos da equipe conforme o bioma da região.",
    manualPageId: "tipos-status",
    chapterUnlock: 2,
  },
  {
    id: "items",
    order: 11,
    title: "Suprimentos e Serviços",
    summary: "Visite a clínica e o posto de suprimentos na Base Âmbar para preparar a equipe.",
    hint: "Use créditos no Posto de Suprimentos ou na Clínica antes da partida.",
    manualPageId: "itens-servicos",
    chapterUnlock: 3,
  },
  {
    id: "boss",
    order: 12,
    title: "Guardiões e Telegráficos",
    summary: "Guardiões possuem fases de fúria e ataques telegrafados de maior alcance.",
    hint: "Observe o anel de aviso no solo e use a esquiva no momento certo.",
    manualPageId: "chefes-guardioes",
    chapterUnlock: 3,
  },
];
