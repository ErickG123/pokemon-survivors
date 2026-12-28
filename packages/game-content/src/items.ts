import reference from "../data/reference.json";
import type { EffectId } from "./effects";

/** Raridade do item. Nada tem a ver com a raridade de criaturas. */
export const tiers = {
  common: { name: "Comum", color: "#8b9088" },
  uncommon: { name: "Incomum", color: "#4f9a4a" },
  rare: { name: "Raro", color: "#3a7fc4" },
  epic: { name: "Épico", color: "#8a55c9" },
  legendary: { name: "Lendário", color: "#d18a1c" },
} as const;
export type Tier = keyof typeof tiers;
export const tierOrder = Object.keys(tiers) as Tier[];
export const itemCategories = { capture: "Captura", recovery: "Recuperação", boost: "Reforço", prep: "Preparo", material: "Material", evolution: "Evolução" } as const;
export type ItemCategory = keyof typeof itemCategories;

/** O que o núcleo faz quando o item é usado em campo. Sem efeito possível, o uso é recusado e nada é gasto. */
export type ItemUse = { heal?: number; cleanse?: EffectId[]; effect?: EffectId };
export type ItemDefinition = {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  tier: Tier;
  /** Preço no posto. Sem preço, não é vendido lá. */
  cost?: number;
  /** Quanto o posto paga. Sem valor, não é comprado de volta. */
  sell?: number;
  /** Quanto cabe no estoque da base, venha da loja ou de coleta. */
  stockMax: number;
  /** Quanto pode sair em uma expedição. */
  carryMax: number;
  /** Capítulo que libera a venda. */
  requiresFlag?: string;
  /** Serviço da clínica: não aparece no posto nem é revendido. */
  service?: "clinic";
  use?: ItemUse;
  /** Pesquisa recebida ao entregar um ao laboratório. */
  study?: number;
  /** Identificador factual na PokéAPI, quando o item tem equivalente. Efeito, preço e raridade são do Field Atlas. */
  externalRef?: number;
};
const ref = (berry: keyof typeof reference.items) => reference.items[berry].itemId;
const list: ItemDefinition[] = [
  { id: "capture_orb_plus", name: "Esfera de Campo+", description: "Cada uma levada soma 2 esferas de captura à saída.", category: "capture", tier: "uncommon", cost: 15, sell: 7, stockMax: 99, carryMax: 5 },
  { id: "field_kit", name: "Kit de Primeiros Socorros", description: "Cada um levado soma 15 de vida máxima à equipe na saída.", category: "prep", tier: "uncommon", cost: 25, sell: 12, stockMax: 99, carryMax: 3 },
  { id: "research_tonic", name: "Tônico de Pesquisa", description: "Levado na saída, soma 20% à pesquisa se a equipe extrair.", category: "prep", tier: "rare", cost: 30, sell: 15, stockMax: 99, carryMax: 1 },
  { id: "clinic_prep", name: "Preparo clínico", description: "Na próxima saída, o primeiro da equipe a cair se levanta com 40% da vida.", category: "prep", tier: "common", cost: 10, stockMax: 1, carryMax: 1, service: "clinic" },
  { id: "oran_berry", name: "Fruta Oran", description: "Recupera 30 de vida de quem lidera.", category: "recovery", tier: "common", cost: 8, sell: 3, stockMax: 99, carryMax: 5, use: { heal: 30 }, externalRef: ref("oran") },
  { id: "sitrus_berry", name: "Fruta Sitrus", description: "Recupera 60 de vida de quem lidera.", category: "recovery", tier: "uncommon", cost: 20, sell: 9, stockMax: 99, carryMax: 3, use: { heal: 60 }, requiresFlag: "ch1_cleared", externalRef: ref("sitrus") },
  { id: "pecha_berry", name: "Fruta Pecha", description: "Remove veneno.", category: "recovery", tier: "common", cost: 6, sell: 2, stockMax: 99, carryMax: 3, use: { cleanse: ["poison"] }, externalRef: ref("pecha") },
  { id: "rawst_berry", name: "Fruta Rawst", description: "Remove queimadura.", category: "recovery", tier: "common", cost: 6, sell: 2, stockMax: 99, carryMax: 3, use: { cleanse: ["burn"] }, externalRef: ref("rawst") },
  { id: "lum_berry", name: "Fruta Lum", description: "Remove todos os efeitos negativos.", category: "recovery", tier: "rare", cost: 26, sell: 12, stockMax: 99, carryMax: 2, use: { cleanse: ["poison", "burn", "slow", "stun", "frail"] }, requiresFlag: "ch2_cleared", externalRef: ref("lum") },
  { id: "swift_tonic", name: "Tônico Ágil", description: "Agilidade por 10 s: anda 25% mais rápido.", category: "boost", tier: "uncommon", cost: 14, sell: 6, stockMax: 99, carryMax: 3, use: { effect: "haste" } },
  { id: "shell_tonic", name: "Tônico Couraça", description: "Couraça por 10 s: recebe 30% menos dano.", category: "boost", tier: "uncommon", cost: 18, sell: 8, stockMax: 99, carryMax: 3, use: { effect: "ward" }, requiresFlag: "ch1_cleared" },
  { id: "focus_tonic", name: "Tônico de Foco", description: "Foco por 10 s: 20% mais dano e recarga mais curta.", category: "boost", tier: "rare", cost: 24, sell: 11, stockMax: 99, carryMax: 2, use: { effect: "focus" }, requiresFlag: "ch2_cleared" },
  { id: "moss_infusion", name: "Infusão de Musgo", description: "Regeneração por 8 s: 5 de vida por segundo.", category: "boost", tier: "uncommon", cost: 16, sell: 7, stockMax: 99, carryMax: 3, use: { effect: "regen" } },
  { id: "field_quartz", name: "Quartzo de Campo", description: "Cristal comum. O laboratório estuda e o posto compra.", category: "material", tier: "common", sell: 4, study: 5, stockMax: 99, carryMax: 0 },
  { id: "pearl_shell", name: "Concha Perolada", description: "Trazida pela maré. O laboratório estuda e o posto compra.", category: "material", tier: "uncommon", sell: 9, study: 11, stockMax: 99, carryMax: 0 },
  { id: "raw_amber", name: "Âmbar Bruto", description: "Resina antiga com um inseto dentro.", category: "material", tier: "rare", sell: 22, study: 26, stockMax: 99, carryMax: 0 },
  { id: "veil_essence", name: "Essência do Véu", description: "Luz fria recolhida onde o Véu é fino. Três abrem a investigação de um encontro raro.", category: "material", tier: "rare", sell: 18, study: 24, stockMax: 99, carryMax: 0 },
  { id: "star_shard", name: "Estilhaço Celeste", description: "Metal que caiu do céu. O observatório paga bem.", category: "material", tier: "epic", sell: 55, study: 70, stockMax: 99, carryMax: 0 },
  { id: "old_seal", name: "Selo dos Antigos", description: "Peça única das ruínas, disputada por colecionadores.", category: "material", tier: "legendary", sell: 140, study: 180, stockMax: 99, carryMax: 0 },
  { id: "lineage_crystal", name: "Cristal de Linhagem", description: "Usado na Coleção: uma linha treinada passa a sair já na última forma.", category: "evolution", tier: "epic", stockMax: 99, carryMax: 0 },
];
export const items: Record<string, ItemDefinition> = Object.fromEntries(list.map((i) => [i.id, i]));
export const itemList = list;
export const item = (id: string): ItemDefinition | undefined => items[id];
/** Tudo o que se compra na base, incluindo o preparo clínico. */
export const shopCatalog = list.filter((i): i is ItemDefinition & { cost: number } => i.cost !== undefined);

/** Um item só existe se fizer algo: usar em campo, valer na partida, ser estudado, vendido ou gasto em evolução. */
export function validateItems(defs = list): string[] {
  const atDeparture = ["capture_orb_plus", "field_kit", "research_tonic", "clinic_prep"];
  return defs.flatMap((i) => [
    ...(defs.filter((x) => x.id === i.id).length > 1 ? [`${i.id}: duplicado`] : []),
    ...(!i.use && !i.study && !i.service && !atDeparture.includes(i.id) && i.category !== "evolution" ? [`${i.id}: sem função`] : []),
    ...(i.carryMax > i.stockMax || i.carryMax < 0 || i.stockMax < 1 ? [`${i.id}: limites inválidos`] : []),
    ...(i.sell !== undefined && i.cost !== undefined && i.sell >= i.cost ? [`${i.id}: revenda dá lucro`] : []),
    ...(i.use && !i.carryMax ? [`${i.id}: usável, mas não sai da base`] : []),
  ]);
}
