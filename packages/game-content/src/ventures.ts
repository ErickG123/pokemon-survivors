/** Incursões: lugares e eventos com começo, meio e fim. O núcleo executa as etapas; aqui só há dados. */
export type Pack = { species: number; at: string; n?: number };
export type Stage = {
  id: string;
  title: string;
  hint: string;
  /**
   * inspect: investigar todos os pontos, em qualquer ordem.
   * sequence: acender na ordem que os sinais revelam; errar apaga tudo.
   * resonance: acender todos dentro do prazo.
   * align: girar cada disco até a posição que os sinais revelam.
   * boss: vencer (ou, se a regra permitir, capturar) o chefe.
   */
  kind: "inspect" | "sequence" | "resonance" | "align" | "boss";
  /** Pontos do mundo desta etapa. */
  targets?: string[];
  seconds?: number;
  /** Portão que se abre ao concluir. */
  opens?: string;
  /** Quem espera na sala desta etapa. */
  packs?: Pack[];
  boss?: { species: number; at: string; title: string };
};
export type Venture = {
  id: string;
  kind: "place" | "event";
  title: string;
  world: string;
  /** Capítulos e marcos exigidos. */
  requires: string[];
  /** O que se paga para tentar. Só sai do estoque quando a tentativa começa. */
  cost?: { item: string; quantity: number };
  summary: string;
  /** Texto mostrado enquanto o evento ainda é só uma pista. */
  clue?: string;
  stages: Stage[];
  first: { credits: number; research: number; items: Record<string, number> };
  /** Marco gravado na primeira conclusão. */
  grants?: string;
  /** Regra própria de captura do chefe. Sem ela, o chefe não pode ser capturado. */
  capture?: { maxHp: number; chance: number };
  /** Encontro lendário ou mítico: só existe aqui. */
  exclusive?: boolean;
  coop: boolean;
};
const symbols = ["Lua", "Folha", "Onda"];
/** Direção de um disco, em quartos de volta. */
export const bearings = ["Norte", "Leste", "Sul", "Oeste"];
/** Nome de cada lanterna, na ordem dos pontos do mundo. */
export const symbolOf = (target: string) => symbols[Number(target.slice(-1)) - 1] || target;

export const ventures: Venture[] = [
  {
    id: "memorial", kind: "place", title: "Memorial das Lanternas", world: "memorial", requires: ["ch1_cleared"], coop: true,
    summary: "Um jardim de pedra onde as lanternas indicam o caminho dos que partiram. Leia as inscrições e acenda as luzes na ordem certa.",
    stages: [
      { id: "signs", title: "Leia as três inscrições", hint: "Cada pedra guarda a ordem de uma lanterna", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"] },
      { id: "lanterns", title: "Acenda as lanternas na ordem", hint: "Errar apaga todas e atrai visitantes", kind: "sequence", targets: ["lantern-1", "lantern-2", "lantern-3"], opens: "gate-1" },
    ],
    first: { credits: 40, research: 50, items: { veil_essence: 2, sitrus_berry: 2 } }, grants: "memorial_cleared",
  },
  {
    id: "veil-tower", kind: "place", title: "Torre do Véu", world: "veil", requires: ["ch2_cleared", "memorial_cleared"], coop: true,
    summary: "Três salas de pedra e vidro colorido. Alguém ainda mantém o grande candelabro aceso.",
    stages: [
      { id: "vestibule", title: "Investigue o vestíbulo", hint: "Três sinais contam a ordem das luzes", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"], opens: "gate-1", packs: [{ species: 607, at: "hall-a", n: 2 }, { species: 708, at: "hall-b" }] },
      { id: "gallery", title: "Estabilize as lanternas da galeria", hint: "Siga a ordem dos sinais", kind: "sequence", targets: ["lantern-1", "lantern-2", "lantern-3"], opens: "gate-2", packs: [{ species: 562, at: "gallery-a", n: 2 }, { species: 679, at: "gallery-b" }, { species: 607, at: "gallery-c" }] },
      { id: "keeper", title: "Enfrente o Guardião do Candelabro", hint: "A chama azul fragiliza: esquive o disparo", kind: "boss", boss: { species: 609, at: "throne", title: "Guardião do Candelabro" } },
    ],
    first: { credits: 90, research: 110, items: { lineage_crystal: 1, veil_essence: 2 } }, grants: "veil_cleared",
  },
  {
    id: "echo-cave", kind: "place", title: "Gruta dos Ecos", world: "echo", requires: ["ch3_cleared"], coop: true,
    summary: "Um anel de túneis em volta de um lago subterrâneo. Os cristais só respondem se cantarem juntos, e o teto não gosta de barulho.",
    stages: [
      { id: "resonance", title: "Faça os três cristais ressoarem juntos", hint: "Depois do primeiro, há 40 segundos para os outros", kind: "resonance", seconds: 40, targets: ["crystal-1", "crystal-2", "crystal-3"], opens: "gate-1", packs: [{ species: 524, at: "west", n: 2 }, { species: 703, at: "north" }, { species: 529, at: "east", n: 2 }] },
      { id: "colossus", title: "Vença o Colosso de Cristal", hint: "Ele investe em linha reta: saia do caminho", kind: "boss", boss: { species: 526, at: "heart", title: "Colosso de Cristal" } },
    ],
    first: { credits: 120, research: 140, items: { lineage_crystal: 1, star_shard: 1 } }, grants: "echo_cleared",
  },
  {
    id: "ember-cave", kind: "place", title: "Caverna da Brasa", world: "ember", requires: ["ch4_cleared"], coop: true,
    summary: "Fissuras que respiram em ritmo certo cortam a galeria. Feche as válvulas antigas e o fogo recua; o que mora no fundo, não.",
    stages: [
      { id: "gallery", title: "Feche as duas válvulas da galeria", hint: "As fissuras sopram em ritmo: espere, atravesse, feche", kind: "inspect", targets: ["valve-1", "valve-2"], opens: "gate-1", packs: [{ species: 850, at: "west", n: 2 }, { species: 838, at: "east" }] },
      { id: "terrace", title: "Leia os três marcos de calor", hint: "Um caminho é curto e sopra; o outro é longo e habitado", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"], opens: "gate-2", packs: [{ species: 757, at: "long-a", n: 2 }, { species: 524, at: "long-b", n: 2 }] },
      { id: "furnace", title: "Enfrente a Serpente da Fornalha", hint: "Ela corre em linha reta e o chão ainda sopra", kind: "boss", boss: { species: 851, at: "heart", title: "Serpente da Fornalha" } },
    ],
    first: { credits: 150, research: 170, items: { basalt_hide: 1, star_shard: 1 } }, grants: "ember_cleared",
  },
  {
    id: "wind-shrine", kind: "place", title: "Santuário dos Ventos", world: "wind", requires: ["ch4_cleared", "memorial_cleared"], coop: true,
    summary: "Pátios suspensos ligados por passarelas. O vento empurra quem passa, e os discos de pedra dizem para onde ele deveria soprar.",
    stages: [
      { id: "seals", title: "Alinhe os três discos de vento", hint: "Cada inscrição mostra a direção de um disco. Esquivar atravessa a rajada", kind: "align", targets: ["dial-1", "dial-2", "dial-3"], opens: "gate-1", packs: [{ species: 821, at: "west", n: 2 }, { species: 527, at: "east", n: 2 }] },
      { id: "warden", title: "Vença a Sentinela de Aço", hint: "Ela investe de longe: use os arcos como abrigo", kind: "boss", boss: { species: 823, at: "court", title: "Sentinela de Aço" } },
    ],
    first: { credits: 160, research: 180, items: { sight_lens: 1, lineage_crystal: 1 } }, grants: "wind_cleared",
  },
  {
    id: "tide-crypt", kind: "place", title: "Cripta das Marés", world: "tide", requires: ["ch3_cleared"], coop: true,
    summary: "Câmaras que o mar visita duas vezes por dia. Cada alavanca vira a maré: uma passagem seca, outra se fecha.",
    stages: [
      { id: "chambers", title: "Reúna os três registros da cripta", hint: "Vire a maré nas alavancas para abrir a outra ala", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"], opens: "gate-1", packs: [{ species: 688, at: "west", n: 2 }, { species: 767, at: "east", n: 2 }, { species: 747, at: "inner" }] },
      { id: "keeper", title: "Enfrente o Guardião da Maré Alta", hint: "Ele bate perto e forte: ataque depois do golpe", kind: "boss", boss: { species: 689, at: "altar", title: "Guardião da Maré Alta" } },
    ],
    first: { credits: 130, research: 150, items: { tide_bell: 1, pearl_shell: 3 } }, grants: "tide_cleared",
  },
  {
    id: "horizon-chamber", kind: "place", title: "Câmara do Horizonte", world: "horizon", requires: ["ch5_cleared", "wind_cleared"], coop: true,
    summary: "Sob o observatório, um salão mede um céu que não existe mais. É a prova mais longa do atlas.",
    stages: [
      { id: "charts", title: "Leia as três cartas do céu", hint: "Elas mostram a posição dos anéis", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"], opens: "gate-1", packs: [{ species: 679, at: "hall-a", n: 2 }, { species: 605, at: "hall-b" }] },
      { id: "rings", title: "Gire os anéis até a posição das cartas", hint: "Cada toque vira um quarto de volta", kind: "align", targets: ["dial-1", "dial-2", "dial-3"], opens: "gate-2", packs: [{ species: 774, at: "ring-a", n: 2 }, { species: 599, at: "ring-b", n: 2 }] },
      { id: "stars", title: "Acenda os três cristais do teto", hint: "Depois do primeiro, há 35 segundos. O teto cede", kind: "resonance", seconds: 35, targets: ["crystal-1", "crystal-2", "crystal-3"], opens: "gate-3", packs: [{ species: 703, at: "star-a" }] },
      { id: "edge", title: "Enfrente o Juiz do Horizonte", hint: "Golpe em leque de longe, área marcada em fúria", kind: "boss", boss: { species: 681, at: "throne", title: "Juiz do Horizonte" } },
    ],
    first: { credits: 260, research: 320, items: { horizon_sigil: 1, old_seal: 1 } }, grants: "horizon_cleared",
  },
  {
    id: "shadow-vigil", kind: "event", title: "Vigília da Sombra", world: "memorial", requires: ["veil_cleared"], coop: true, exclusive: true, cost: { item: "veil_essence", quantity: 3 },
    summary: "Com três Essências do Véu, as lanternas do Memorial chamam quem se esconde na sombra dos outros.",
    clue: "Quem apagou o candelabro da Torre viu uma sombra sem dono atravessar o Memorial.",
    stages: [
      { id: "signs", title: "Reúna os três rastros", hint: "As inscrições guardam marcas recentes", kind: "inspect", targets: ["sign-1", "sign-2", "sign-3"], opens: "gate-1" },
      { id: "shadow", title: "Encare a Sombra sem Dono", hint: "Enfraqueça até um quarto da vida para tentar contê-la", kind: "boss", boss: { species: 802, at: "tomb", title: "Sombra sem Dono" } },
    ],
    first: { credits: 150, research: 200, items: { star_shard: 1 } }, capture: { maxHp: 0.25, chance: 0.45 },
  },
  {
    id: "high-wind", kind: "event", title: "Vigília do Vento Alto", world: "observatory", requires: ["ch5_cleared", "echo_cleared"], coop: true, exclusive: true, cost: { item: "star_shard", quantity: 1 },
    summary: "Um Estilhaço Celeste no pátio do observatório acorda a tempestade que dorme no planalto.",
    clue: "Os astrolábios do observatório giram sozinhos quando um pedaço de céu se aproxima.",
    stages: [
      { id: "readings", title: "Faça três leituras do vento", hint: "As amostras do planalto servem de instrumento", kind: "inspect", targets: ["sample-1", "sample-2", "sample-3"] },
      { id: "storm", title: "Enfrente o Senhor da Rajada", hint: "Enfraqueça até um quarto da vida para tentar contê-lo", kind: "boss", boss: { species: 641, at: "objective", title: "Senhor da Rajada" } },
    ],
    first: { credits: 220, research: 280, items: { old_seal: 1 } }, capture: { maxHp: 0.25, chance: 0.4 },
  },
];
export const venture = (id?: string) => ventures.find((v) => v.id === id);
/** Lugar especial que ocupa este mundo inteiro: entrar nele é começar a incursão. */
export const placeVenture = (world: string) => ventures.find((v) => v.kind === "place" && v.world === world);

const markers: Record<string, string> = { memorial_cleared: "Conclua o Memorial das Lanternas", veil_cleared: "Conclua a Torre do Véu", echo_cleared: "Conclua a Gruta dos Ecos", ember_cleared: "Conclua a Caverna da Brasa", wind_cleared: "Conclua o Santuário dos Ventos", tide_cleared: "Conclua a Cripta das Marés", horizon_cleared: "Conclua a Câmara do Horizonte" };
export const requirementText = (flag?: string) => (!flag ? "" : markers[flag] || `Conclua o Capítulo ${flag.replace(/\D/g, "")}`);
export function validateVentures(list = ventures): string[] {
  return list.flatMap((v) => [
    ...(list.filter((x) => x.id === v.id).length > 1 ? [`${v.id}: duplicada`] : []),
    ...(v.kind === "event" && !v.clue ? [`${v.id}: evento sem pista`] : []),
    ...(v.capture && !v.stages.some((s) => s.boss) ? [`${v.id}: captura sem chefe`] : []),
    ...v.stages.flatMap((s) => (s.kind === "boss" ? (s.boss ? [] : [`${v.id}/${s.id}: sem chefe`]) : s.targets?.length ? [] : [`${v.id}/${s.id}: sem pontos`])),
  ]);
}
