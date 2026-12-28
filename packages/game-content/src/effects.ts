/** Efeitos temporários. O núcleo é o único que aplica, conta e encerra; a tela só mostra o que estiver ativo. */
export type EffectId = "haste" | "ward" | "regen" | "focus" | "slow" | "poison" | "burn" | "stun" | "frail";
export type EffectDefinition = {
  id: EffectId;
  name: string;
  good: boolean;
  /** Duração padrão, em segundos. */
  seconds: number;
  /** Vida somada (ou retirada) a cada segundo, por acúmulo. */
  perSecond?: number;
  /** Multiplicadores, por acúmulo. */
  speed?: number;
  taken?: number;
  dealt?: number;
  recharge?: number;
  /** Impede andar e agir. */
  stun?: boolean;
  /** Reaplicar soma um acúmulo até aqui e renova a duração. */
  stacks: number;
  /** Segundos sem poder receber de novo depois que acaba. */
  immunity?: number;
  text: string;
};
const list: EffectDefinition[] = [
  { id: "haste", name: "Agilidade", good: true, seconds: 10, speed: 1.25, stacks: 1, text: "Anda 25% mais rápido." },
  { id: "ward", name: "Couraça", good: true, seconds: 10, taken: 0.7, stacks: 1, text: "Recebe 30% menos dano." },
  { id: "regen", name: "Regeneração", good: true, seconds: 8, perSecond: 5, stacks: 1, text: "Recupera 5 de vida por segundo." },
  { id: "focus", name: "Foco", good: true, seconds: 10, dealt: 1.2, recharge: 0.8, stacks: 1, text: "Causa 20% mais dano e recarrega 20% mais rápido." },
  { id: "slow", name: "Lentidão", good: false, seconds: 2, speed: 0.6, stacks: 1, text: "Anda 40% mais devagar." },
  { id: "poison", name: "Veneno", good: false, seconds: 4, perSecond: -2, stacks: 3, text: "Perde 2 de vida por segundo, por acúmulo (até 3)." },
  { id: "burn", name: "Queimadura", good: false, seconds: 2, perSecond: -3, dealt: 0.9, stacks: 1, text: "Perde 3 de vida por segundo e causa 10% menos dano." },
  { id: "stun", name: "Atordoado", good: false, seconds: 0.6, stun: true, stacks: 1, immunity: 4, text: "Não anda nem age por um instante. Depois, 4 s de imunidade." },
  { id: "frail", name: "Fragilidade", good: false, seconds: 4, taken: 1.2, stacks: 1, text: "Recebe 20% mais dano." },
];
export const effects = Object.fromEntries(list.map((e) => [e.id, e])) as Record<EffectId, EffectDefinition>;
/** Guardiões não são atordoados e sofrem metade da lentidão. */
export const bossImmune: EffectId[] = ["stun"];
