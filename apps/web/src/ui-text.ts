import { playableWorlds } from "../../../packages/game-content/src/worlds";
import type { World } from "../../../packages/game-core/src/index";

/** Texto de apresentação por layout de mundo; nenhuma regra mora aqui. */
type Place = { file: string; name: string; biome: string; mark: string; research: string; hint: string; diff: number; flag?: string; region: string; blurb: string; enter: string };
const texts: Omit<Place, "flag">[] = [
  { file: "forest", name: "Floresta de Âmbar", biome: "Floresta", mark: "ruína", research: "Pesquisa na floresta", hint: "Investigue a relíquia da ruína", diff: 1, region: "forest-01", blurb: "Um riacho corta a mata e a ponte leva ao santuário tomado pelo musgo.", enter: "Entrar na floresta" },
  { file: "forest-12346", name: "Bosque · Trilha Norte", biome: "Mata alta", mark: "árvore-mirante", research: "Pesquisa no Bosque das Copas", hint: "Investigue a relíquia da árvore-mirante", diff: 2, region: "forest-north", blurb: "Copas gigantes em volta de um lago de vitórias-régias.", enter: "Entrar na floresta" },
  { file: "forest-12347", name: "Bosque · Trilha Sul", biome: "Campos dourados", mark: "moinho", research: "Pesquisa nos campos do sul", hint: "Investigue a relíquia do moinho", diff: 2, region: "forest-01", blurb: "Outono permanente, lavouras cercadas e um velho moinho d’água.", enter: "Entrar na floresta" },
  { file: "coast", name: "Porto das Marés", biome: "Costa", mark: "farol", research: "Pesquisa na enseada", hint: "Investigue a relíquia do farol", diff: 3, region: "coast-01", blurb: "Areia clara, cabanas de pescadores e um píer que avança sobre o mar.", enter: "Partir para a costa" },
  { file: "base-ambar", name: "Base Âmbar (Segura)", biome: "Base", mark: "torre", research: "Ronda da base", hint: "Verifique o sinal da torre", diff: 1, region: "base-ambar", blurb: "Praça, laboratório, clínica e pátio de treino. Lugar bom para aprender.", enter: "Partir para a base" },
  { file: "caldera", name: "Vila da Caldeira", biome: "Vulcão", mark: "altar", research: "Pesquisa na caldeira", hint: "Investigue a relíquia do altar de obsidiana", diff: 4, region: "caldera-01", blurb: "Basalto, cinza e um rio de lava com uma única ponte de pedra.", enter: "Partir para a caldeira" },
  { file: "observatory", name: "Observatório Esquecido", biome: "Planalto", mark: "observatório", research: "Pesquisa no observatório", hint: "Investigue a relíquia do pátio celeste", diff: 5, region: "observatory-01", blurb: "Um anel de pedra, astrolábios e a cúpula que ninguém abre há décadas.", enter: "Partir para o planalto" },
];
/** A condição de acesso vem do conteúdo, a mesma que o servidor confere. */
export const places: Place[] = texts.map((t) => ({ ...t, flag: playableWorlds.find((w) => w.file === t.file)?.flag }));
const layouts = ["forest", "canopy", "autumn", "coast", "base", "caldera", "observatory"];
export const placeOf = (w: World): Place => places[Math.max(0, layouts.indexOf(w.layout || "forest"))];

export const typeNames: Record<string, string> = {
  grass: "Planta", fire: "Fogo", water: "Água", normal: "Normal", bug: "Inseto", rock: "Pedra",
  ghost: "Fantasma", dark: "Sombrio", fighting: "Lutador", poison: "Veneno",
};
export const archetypes: Record<string, string> = { striker: "Atacante", ranged: "À distância", tank: "Resistente", support: "Suporte", mobility: "Ágil" };
export const chapterOf = (flag?: string) => (flag ? `Conclua o Capítulo ${flag.replace(/\D/g, "")}` : "");
export const actionNames: Record<string, string> = {
  up: "Mover para cima", down: "Mover para baixo", left: "Mover para a esquerda", right: "Mover para a direita",
  skill: "Usar técnica", dodge: "Esquivar", interact: "Interagir", capture: "Capturar", next: "Próximo da equipe", previous: "Anterior da equipe",
};
export const keyLabel = (key: string) =>
  key === "Space" ? "Espaço" : (({ ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" }) as Record<string, string>)[key] || key.replace(/^Key|^Digit/, "");
export const clockText = (ticks: number) => {
  const s = Math.round(ticks / 60);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
export const decimal = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
