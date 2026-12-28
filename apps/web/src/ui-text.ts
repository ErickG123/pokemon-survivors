import { item, type Gear } from "../../../packages/game-content/src/items";
import { requirementText } from "../../../packages/game-content/src/ventures";
import { missingFlag, playableWorlds } from "../../../packages/game-content/src/worlds";
import type { World } from "../../../packages/game-core/src/index";

/** Texto de apresentação por layout de mundo; nenhuma regra mora aqui. */
type Place = { file: string; name: string; biome: string; mark: string; research: string; hint: string; diff: number; flags: string[]; region: string; blurb: string; enter: string };
const texts: Omit<Place, "flags" | "diff">[] = [
  { file: "forest", name: "Floresta de Âmbar", biome: "Floresta", mark: "ruína", research: "Pesquisa na floresta", hint: "Investigue a relíquia da ruína", region: "forest-01", blurb: "Um riacho corta a mata e a ponte leva ao santuário tomado pelo musgo.", enter: "Partir para a Floresta de Âmbar" },
  { file: "forest-12346", name: "Bosque · Trilha Norte", biome: "Mata alta", mark: "árvore-mirante", research: "Pesquisa no Bosque das Copas", hint: "Investigue a relíquia da árvore-mirante", region: "forest-north", blurb: "Copas gigantes em volta de um lago de vitórias-régias.", enter: "Partir para a Trilha Norte" },
  { file: "forest-12347", name: "Bosque · Trilha Sul", biome: "Campos dourados", mark: "moinho", research: "Pesquisa nos campos do sul", hint: "Investigue a relíquia do moinho", region: "forest-01", blurb: "Outono permanente, lavouras cercadas e um velho moinho d’água.", enter: "Partir para a Trilha Sul" },
  { file: "coast", name: "Porto das Marés", biome: "Costa", mark: "farol", research: "Pesquisa na enseada", hint: "Investigue a relíquia do farol", region: "coast-01", blurb: "Areia clara, cabanas de pescadores e um píer que avança sobre o mar.", enter: "Partir para o Porto das Marés" },
  { file: "base-ambar", name: "Base Âmbar (Segura)", biome: "Base", mark: "torre", research: "Ronda da base", hint: "Verifique o sinal da torre", region: "base-ambar", blurb: "Praça, laboratório, clínica e pátio de treino. Lugar bom para aprender.", enter: "Ir à praça da base" },
  { file: "caldera", name: "Vila da Caldeira", biome: "Vulcão", mark: "altar", research: "Pesquisa na caldeira", hint: "Investigue a relíquia do altar de obsidiana", region: "caldera-01", blurb: "Basalto, cinza e um rio de lava com uma única ponte de pedra.", enter: "Partir para a Caldeira" },
  { file: "observatory", name: "Observatório Esquecido", biome: "Planalto", mark: "observatório", research: "Pesquisa no observatório", hint: "Investigue a relíquia do pátio celeste", region: "observatory-01", blurb: "Um anel de pedra, astrolábios e a cúpula que ninguém abre há décadas.", enter: "Partir para o Observatório" },
  { file: "memorial", name: "Memorial das Lanternas", biome: "Incursão · jardim", mark: "mausoléu", research: "Memorial das Lanternas", hint: "Recolha o registro do mausoléu", region: "memorial-01", blurb: "Pedra, hera e luz baixa. As lanternas guardam uma ordem.", enter: "Entrar no Memorial" },
  { file: "veil", name: "Torre do Véu", biome: "Incursão · torre", mark: "candelabro", research: "Torre do Véu", hint: "Recolha o registro do candelabro", region: "veil-01", blurb: "Três salas, vitrais altos e um candelabro que ninguém apaga.", enter: "Subir a Torre do Véu" },
  { file: "echo", name: "Gruta dos Ecos", biome: "Incursão · gruta", mark: "coração", research: "Gruta dos Ecos", hint: "Recolha o registro do coração da gruta", region: "echo-01", blurb: "Túneis em anel, cristais que cantam e um teto que não gosta de barulho.", enter: "Descer à Gruta" },
  { file: "tide", name: "Cripta das Marés", biome: "Incursão · cripta", mark: "altar", research: "Cripta das Marés", hint: "Recolha o registro do altar", region: "tide-01", blurb: "Corais, sarcófagos e passagens que o mar abre e fecha.", enter: "Descer à Cripta" },
  { file: "ember", name: "Caverna da Brasa", biome: "Incursão · fornalha", mark: "fornalha", research: "Caverna da Brasa", hint: "Recolha o registro da fornalha", region: "ember-01", blurb: "Basalto quente e fissuras que sopram sempre no mesmo ritmo.", enter: "Entrar na Caverna da Brasa" },
  { file: "wind", name: "Santuário dos Ventos", biome: "Incursão · alturas", mark: "pátio", research: "Santuário dos Ventos", hint: "Recolha o registro do pátio alto", region: "wind-01", blurb: "Pátios suspensos sobre as nuvens. O vento decide quem atravessa.", enter: "Subir ao Santuário" },
  { file: "horizon", name: "Câmara do Horizonte", biome: "Incursão · pós-campanha", mark: "trono", research: "Câmara do Horizonte", hint: "Recolha o registro do trono", region: "horizon-01", blurb: "Quatro salões, anéis de bronze e o mapa de um céu extinto.", enter: "Descer à Câmara do Horizonte" },
];
/** A condição de acesso vem do conteúdo, a mesma que o servidor confere. */
export const places: Place[] = texts.map((t) => {
  const w = playableWorlds.find((x) => x.file === t.file)!;
  return { ...t, flags: w.flags, diff: w.risk };
});
const layouts = ["forest", "canopy", "autumn", "coast", "base", "caldera", "observatory", "memorial", "veil", "echo", "tide", "ember", "wind", "horizon"];
export const placeOf = (w: World): Place => places[Math.max(0, layouts.indexOf(w.layout || "forest"))];

export const typeNames: Record<string, string> = {
  grass: "Planta", fire: "Fogo", water: "Água", normal: "Normal", bug: "Inseto", rock: "Pedra",
  ghost: "Fantasma", dark: "Sombrio", fighting: "Lutador", poison: "Veneno", electric: "Elétrico", ice: "Gelo", ground: "Terra", flying: "Voador",
  psychic: "Psíquico", dragon: "Dragão", steel: "Aço", fairy: "Fada",
};
export const archetypes: Record<string, string> = { striker: "Atacante", ranged: "À distância", tank: "Resistente", support: "Suporte", mobility: "Ágil" };
export const chapterOf = requirementText;
/** O que falta para entrar; vazio quando a região está aberta. */
export const lockOf = (p: Pick<Place, "flags">, flags: string[]) => requirementText(missingFlag(p, flags));
export const actionNames: Record<string, string> = {
  up: "Mover para cima", down: "Mover para baixo", left: "Mover para a esquerda", right: "Mover para a direita",
  skill: "Usar técnica", dodge: "Esquivar", interact: "Interagir", capture: "Capturar", next: "Próximo da equipe", previous: "Anterior da equipe",
  item1: "Item 1", item2: "Item 2", item3: "Item 3", item4: "Item 4", evolve: "Evoluir",
};
export const keyLabel = (key: string) =>
  key === "Space" ? "Espaço" : (({ ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" }) as Record<string, string>)[key] || key.replace(/^Key|^Digit/, "");
export const clockText = (ticks: number) => {
  const s = Math.round(ticks / 60);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export const decimal = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
export const habitatNames: Record<string, string> = { forest: "Floresta", coast: "Costa", caldera: "Caldeira", observatory: "Observatório", memorial: "Memorial" };
type Reward = { credits?: number; research?: number; items?: Record<string, number> };
export const rewardText = (r: Reward) =>
  [r.credits && `${r.credits} créditos`, r.research && `${r.research} de pesquisa`, ...Object.entries(r.items || {}).map(([id, n]) => `${item(id)?.name} ×${n}`)].filter(Boolean).join(" · ");

/** Texto do que um equipamento muda, montado com os números que o núcleo usa. */
export const gearText = (g: Gear) =>
  [
    g.hp && `Vida máxima +${g.hp}`,
    g.speed && `Velocidade +${Math.round((g.speed - 1) * 100)}%`,
    g.dealt && `Dano causado +${Math.round((g.dealt - 1) * 100)}%`,
    g.taken && `Dano recebido −${Math.round((1 - g.taken) * 100)}%`,
    g.recharge && `Recarga −${Math.round((1 - g.recharge) * 100)}%`,
    g.reach && `Alcance da técnica +${g.reach} m`,
    g.ailment && `Efeitos ruins −${Math.round((1 - g.ailment) * 100)}% de duração`,
    g.mendEvery && `Abaixo da metade, +1 de vida a cada ${g.mendEvery} s`,
  ].filter(Boolean).join(" · ");
