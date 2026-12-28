import { names, speciesIds, starters } from "./index";
import { effects } from "./effects";
import { itemList, tiers } from "./items";
import { learnsetOf, moves } from "./moves";
import { passiveOf, passiveText } from "./passives";
import { regions } from "./world-graph";

export type ManualCategory =
  | "primeiros-passos"
  | "combate"
  | "colecao"
  | "mundo"
  | "servicos"
  | "controles";

export type ManualPage = {
  id: string;
  category: ManualCategory;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
  keywords: string[];
  requiresFlag?: string;
  requiresDiscoveredSpecies?: number;
};

export const manualContentVersion = 3;

export function buildManualPages(): ManualPage[] {
  // Com quase quinhentas espécies, o manual explica a regra e detalha só as iniciais; a Pokédex traz cada uma.
  const techLines = starters
    .map((id) => `${names[id]}: ${learnsetOf(id).map(({ level, move }) => `${moves[move].name} (nível ${level}, poder ${moves[move].power}, alcance ${moves[move].range} m, recarga ${moves[move].cooldown} s). ${moves[move].text}`).join(" ")}`)
    .join(" | ");
  const passiveLines = starters.map((id) => `${names[id]}: ${passiveOf(id).title}. ${passiveText(passiveOf(id))}`).join(" | ");
  const itemLines = itemList.filter((i) => i.carryMax).map((i) => `${i.name}: ${i.description} Até ${i.carryMax} por saída.`).join(" ");
  const effectLines = Object.values(effects).map((e) => `${e.name}: ${e.text}`).join(" ");

  return [
    {
      id: "primeiros-passos",
      category: "primeiros-passos",
      title: "Primeiros Passos na Expedição",
      summary: "Como iniciar uma expedição, cumprir o contrato e extrair com segurança.",
      keywords: ["inicio", "tutorial", "base", "extracao", "objetivo"],
      sections: [
        {
          heading: "Ciclo da Expedição",
          body: "Escolha região, modo, contrato e equipe na Base Âmbar. Cumpra o objetivo em campo (investigar a ruína ou derrotar alvos) e retorne ao círculo dourado de extração pressionando a tecla de interação.",
        },
        {
          heading: "Consolidação de Progresso",
          body: "Capturas feitas em campo ficam pendentes até uma extração bem-sucedida. Abandonar ou ser derrotado descarta capturas pendentes, preservando o progresso já consolidado na base.",
        },
      ],
    },
    {
      id: "combate-tecnicas",
      category: "combate",
      title: "Combate, Esquiva e Técnicas",
      summary: "Regras reais de ataque básico, técnicas elementais e janelas de esquiva.",
      keywords: ["ataque", "tecnica", "esquiva", "cooldown", "dano"],
      sections: [
        {
          heading: "Técnicas das Espécies",
          body: `${techLines} As demais linhas aprendem duas técnicas do tipo principal, nos níveis 1 e 3, e uma do segundo tipo no nível 5.`,
        },
        {
          heading: "Aprender e equipar",
          body: "A pesquisa de cada saída também vira experiência para quem participou. No nível indicado, a linha aprende o golpe para sempre. Escolha a técnica equipada na Coleção, antes de sair; a evolução não muda a escolha.",
        },
        {
          heading: "Passivas",
          body: passiveLines,
        },
        {
          heading: "Esquiva",
          body: "A esquiva concede breve invulnerabilidade (0,35 s) e entra em recarga de 2 s. Use para atravessar ataques telegrafados.",
        },
      ],
    },
    {
      id: "tipos-status",
      category: "combate",
      title: "Tipos Elementais e Estados",
      summary: "Multiplicadores de vantagem elemental e efeitos de estado aplicados em combate.",
      keywords: ["tipo", "vantagem", "fraqueza", "status", "queimadura", "lentidao"],
      sections: [
        {
          heading: "Vantagens Elementais",
          body: "Cada tipo do alvo com fraqueza dobra o dano, cada resistência corta pela metade e a imunidade do selvagem anula a técnica. O golpe básico sempre causa ao menos metade.",
        },
        {
          heading: "Efeitos",
          body: effectLines,
        },
      ],
    },
    {
      id: "captura-evolucao",
      category: "colecao",
      title: "Captura, Coleção e Evolução",
      summary: "Condições para capturar selvagens e evoluir espécies.",
      keywords: ["captura", "evolucao", "pokedex", "colecao", "treinar"],
      sections: [
        {
          heading: "Captura em Campo",
          body: "Espécies capturáveis podem ser capturadas quando seu HP está reduzido. Espécies exclusivas de guardiões não são capturáveis em combate comum.",
        },
        {
          heading: "Três contadores, três usos",
          body: "O nível da saída (Nv, no canto da tela) zera a cada expedição: nos níveis 3 e 6 a equipe evolui até o fim daquela saída. O nível de técnica é permanente e libera golpes. Treinar uma linha na Coleção faz ela sair já na segunda forma; com um Cristal de Linhagem e técnica nível 5, na última.",
        },
      ],
    },
    {
      id: "equipe-companheiros",
      category: "colecao",
      title: "Equipe e Companheiros",
      summary: "Formação de até 3 Pokémon em campo e troca de controle.",
      keywords: ["equipe", "troca", "companheiro", "party", "swap"],
      sections: [
        {
          heading: "Troca de Controle",
          body: "Use Q/E para alternar o Pokémon controlado (recarga de 5 s). Os demais membros acompanham em formação e auxiliam com ataques básicos próximos.",
        },
      ],
    },
    {
      id: "expedicoes-contratos",
      category: "mundo",
      title: "Modos e Contratos",
      summary: "Diferenças entre Expedição, Treino, Defesa (Survivors), Sem Fim e Guardiões.",
      keywords: ["modo", "contrato", "survivors", "endless", "bossrush", "treino"],
      sections: [
        {
          heading: "Modos Disponíveis",
          body: "Expedição: objetivo + extração. Treino: prática sem risco ou perda. Defesa (3 min): sobreviva às hordas. Sem Fim: desafio contínuo. Sequência de Guardiões: 3 ondas de guardiões em arena.",
        },
        {
          heading: "Incursões e eventos",
          body: "Memorial, Torre do Véu e Gruta dos Ecos têm etapas, portões e chefe. Se a equipe cair depois do primeiro portão, recomeça dele uma vez. Eventos são encontros raros: aparecem como pista na aba Desafios e pedem um material para começar.",
        },
        {
          heading: "Coletas",
          body: "Fruteiras, ervas e veios minerais rendem uma vez por saída. No cais, lance a linha e puxe quando a boia afundar. No capim alto, algo pode saltar.",
        },
      ],
    },
    {
      id: "regioes-biomas",
      category: "mundo",
      title: "Regiões e Biomas",
      summary: "Mapa de regiões conectadas, habitats e desbloqueios.",
      keywords: ["regiao", "bioma", "floresta", "costa", "caldeira", "observatorio"],
      sections: regions.map((r) => ({
        heading: `${r.name} (Cap. ${r.chapter})`,
        body: r.description,
      })),
    },
    {
      id: "itens-servicos",
      category: "servicos",
      title: "Base Âmbar, Clínica e Suprimentos",
      summary: "Serviços da base para recuperação, suprimentos e preparação.",
      keywords: ["loja", "clinica", "itens", "creditos", "servicos"],
      sections: [
        {
          heading: "Pesquisa",
          body: "O total de pesquisa é o seu histórico e nunca diminui. O saldo é o que ainda pode ser usado no laboratório da base: relatórios de habitat mostram quem aparece, quando e onde; o estudo de técnica dá experiência a uma espécie.",
        },
        {
          heading: "Raridade",
          body: `${Object.values(tiers).map((t) => t.name).join(", ")}: a borda e o nome mostram a raridade do item. Materiais podem ser vendidos no posto ou entregues ao laboratório por pesquisa.`,
        },
        {
          heading: "Suprimentos e clínica",
          body: `${itemLines} Frutas e tônicos são usados em campo pelas teclas da barra de itens; os que sobrarem voltam com a equipe na extração. O resto é gasto na partida. Treino livre não gasta nada.`,
        },
      ],
    },
    {
      id: "chefes-guardioes",
      category: "combate",
      title: "Guardiões de Ruína",
      summary: "Comportamento de chefes e encontros exclusivos.",
      keywords: ["chefe", "guardiao", "kleavor", "furia"],
      requiresFlag: "ch1_cleared",
      sections: [
        {
          heading: "Padrão de Fúria",
          body: "Quando abaixo de 50% de HP, guardiões entram em fúria: o alcance de ataque aumenta para 3,5 m e o tempo de aviso reduz. Esquive para fora do anel dourado.",
        },
      ],
    },
    {
      id: "controles-atalhos",
      category: "controles",
      title: "Controles e Acessibilidade",
      summary: "Atalhos padrão e opções configuráveis de acessibilidade.",
      keywords: ["controles", "teclas", "acessibilidade", "movimento reduzido", "escala"],
      sections: [
        {
          heading: "Atalhos Padrão",
          body: "WASD move, Clique ataca, 1 usa Técnica, Espaço esquiva, F interage/extrai, R captura, Q/E troca de membro, Z, X, C e V usam os itens da barra, Tab abre o mapa, Esc pausa.",
        },
      ],
    },
    {
      id: "catalogo-referencia",
      category: "colecao",
      title: "Referência do Catálogo",
      summary: `Espécies registradas no pacote atual (${speciesIds.length} formas normalizadas).`,
      keywords: ["catalogo", "pokeapi", "especies", "dados"],
      sections: [
        {
          heading: "Proveniência",
          body: "Dados de espécie normalizados da PokéAPI em snapshot local offline; regras de combate, alcance e recarga são próprias do Field Atlas.",
        },
      ],
    },
  ];
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function searchManual(
  query: string,
  flags: string[] = [],
  category?: ManualCategory,
) {
  const q = normalizeText(query.trim());
  const visible = buildManualPages().filter(
    (p) => !p.requiresFlag || flags.includes(p.requiresFlag),
  );
  return visible.filter((p) => {
    if (category && p.category !== category) return false;
    if (!q) return true;
    const hay = normalizeText(
      [
        p.title,
        p.summary,
        ...p.keywords,
        ...p.sections.map((s) => `${s.heading} ${s.body}`),
      ].join(" "),
    );
    return hay.includes(q);
  });
}
