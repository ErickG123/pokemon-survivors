import React, { useState } from "react";
import { effects } from "../../../../packages/game-content/src/effects";
import { itemCategories, itemList, tierOrder, type ItemCategory, type ItemDefinition } from "../../../../packages/game-content/src/items";
import { requirementText } from "../../../../packages/game-content/src/ventures";
import type { Progress } from "../../../../packages/contracts/src/index";
import { gearText } from "../ui-text";
import { ItemIcon, TierTag } from "./ItemIcon";
import { ActionButton, type Act } from "./Preparation";

const facts = (i: ItemDefinition, p: Progress) =>
  [
    i.use?.effect && effects[i.use.effect].text,
    i.gear && gearText(i.gear),
    i.gear ? "Uma peça por criatura" : i.carryMax ? `Até ${i.carryMax} por saída` : "Fica na base",
    `${p.inventory[i.id] || 0} de ${i.stockMax} no estoque`,
  ].filter(Boolean).join(" · ");

function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <span className="stepper">
      <button type="button" aria-label={`Menos: ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <b aria-label={`Quantidade: ${label}`}>{value}</b>
      <button type="button" aria-label={`Mais: ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      <button type="button" aria-label={`Máximo: ${label}`} disabled={value >= max || max < 1} onClick={() => onChange(max)}>máx.</button>
    </span>
  );
}
function Detail({ children, i, p }: { children: React.ReactNode; i: ItemDefinition; p: Progress }) {
  return (
    <article className="itemDetail" aria-live="polite">
      <header><ItemIcon id={i.id} size={68} /><div><h3>{i.name}</h3><TierTag id={i.id} /> <small>{itemCategories[i.category]}</small></div></header>
      <p>{i.description}</p>
      <p className="fine">{facts(i, p)}</p>
      {children}
    </article>
  );
}
function Shelf({ list, chosen, pick, note, label }: { list: ItemDefinition[]; chosen?: string; pick: (id: string) => void; note: (i: ItemDefinition) => React.ReactNode; label: string }) {
  return (
    <div className="shelf" role="listbox" aria-label={label}>
      {list.map((i) => (
        <button key={i.id} type="button" role="option" aria-selected={i.id === chosen} className={"itemCard " + (i.id === chosen ? "chosen" : "")} onClick={() => pick(i.id)}>
          <ItemIcon id={i.id} size={46} />
          <strong>{i.name}</strong>
          <small>{note(i)}</small>
        </button>
      ))}
    </div>
  );
}

/** Posto de suprimentos: o preço e a regra vêm do domínio; a tela só escolhe item e quantidade. */
export function Shop({ p, act }: { p: Progress; act: Act }) {
  const goods = itemList.filter((i) => i.cost !== undefined && !i.service),
    groups = [...new Set(goods.map((i) => i.category))];
  const [group, setGroup] = useState<ItemCategory | "">(""),
    [id, setId] = useState(goods[0].id),
    [n, setN] = useState(1);
  const list = goods.filter((i) => !group || i.category === group),
    i = list.find((x) => x.id === id) || list[0],
    have = p.inventory[i.id] || 0,
    locked = !!i.requiresFlag && !p.campaignFlags.includes(i.requiresFlag),
    most = Math.max(1, Math.min(i.stockMax - have, Math.floor(p.credits / i.cost!))),
    qty = Math.min(n, most);
  const pick = (x: string) => { setId(x); setN(1); };
  return (
    <div className="market">
      <div>
        <div className="pillRow" role="group" aria-label="Categorias">
          <button type="button" aria-pressed={!group} className={group ? "" : "selected"} onClick={() => { setGroup(""); setN(1); }}>Tudo</button>
          {groups.map((g) => <button key={g} type="button" aria-pressed={g === group} className={g === group ? "selected" : ""} onClick={() => { setGroup(g); setN(1); }}>{itemCategories[g]}</button>)}
        </div>
        <Shelf label="Mercadorias" list={list} chosen={i.id} pick={pick} note={(x) => (x.requiresFlag && !p.campaignFlags.includes(x.requiresFlag) ? "Bloqueado" : `${x.cost} créd. · tem ${p.inventory[x.id] || 0}`)} />
      </div>
      <Detail i={i} p={p}>
        {locked ? <p className="serviceNotice warn">{requirementText(i.requiresFlag)} para comprar.</p> : (
          <>
            <div className="buyRow"><Stepper label={i.name} value={qty} max={most} onChange={setN} /><span>{i.cost! * qty} créditos<small>restam {p.credits - i.cost! * qty}</small></span></div>
            <ActionButton className="primary" p={p} act={act} a={{ type: "buy", item: i.id, quantity: qty }}>Comprar {qty > 1 ? `${qty} ` : ""}{i.name}</ActionButton>
          </>
        )}
      </Detail>
    </div>
  );
}

const orders = { tier: "Raridade", name: "Nome", quantity: "Quantidade" } as const;
export function Bag({ p, act }: { p: Progress; act: Act }) {
  const [query, setQuery] = useState(""),
    [group, setGroup] = useState<ItemCategory | "">(""),
    [order, setOrder] = useState<keyof typeof orders>("tier"),
    [id, setId] = useState(""),
    [n, setN] = useState(1);
  const owned = itemList.filter((i) => p.inventory[i.id] && !i.service);
  const list = owned
    .filter((i) => (!group || i.category === group) && i.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (order === "tier" ? tierOrder.indexOf(b.tier) - tierOrder.indexOf(a.tier) : order === "quantity" ? p.inventory[b.id] - p.inventory[a.id] : 0) || a.name.localeCompare(b.name));
  if (!owned.length) return <p className="emptyState">A bolsa está vazia. Frutas, minérios, baús e selvagens rendem itens em campo; o posto vende o básico.</p>;
  const i = list.find((x) => x.id === id) || list[0],
    have = i ? p.inventory[i.id] : 0,
    qty = Math.min(n, have || 1);
  return (
    <div className="market">
      <div>
        <div className="filterRow">
          <input type="search" aria-label="Buscar na bolsa" placeholder="Buscar item" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Categoria" value={group} onChange={(e) => setGroup(e.target.value as ItemCategory | "")}>
            <option value="">Todas as categorias</option>
            {[...new Set(owned.map((x) => x.category))].map((g) => <option key={g} value={g}>{itemCategories[g]}</option>)}
          </select>
          <select aria-label="Ordem" value={order} onChange={(e) => setOrder(e.target.value as keyof typeof orders)}>
            {Object.entries(orders).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {list.length ? <Shelf label="Bolsa" list={list} chosen={i?.id} pick={(x) => { setId(x); setN(1); }} note={(x) => <>×{p.inventory[x.id]}{p.loadout[x.id] ? ` · ${Math.min(p.loadout[x.id], p.inventory[x.id])} na mochila` : ""}</>} /> : <p className="emptyState">Nada com esse filtro.</p>}
      </div>
      {i && (
        <Detail i={i} p={p}>
          {i.gear && <p className="fine">Equipe na Coleção, na ficha da criatura. Peça em uso não aparece aqui nem pode ser vendida.</p>}
          {i.category === "evolution" && <p className="fine">Use na Coleção, em uma linha treinada com técnica nível 5.</p>}
          {(i.sell !== undefined || i.study !== undefined) && <div className="buyRow"><Stepper label={i.name} value={qty} max={have} onChange={setN} /></div>}
          {i.study !== undefined && <ActionButton className="primary" p={p} act={act} a={{ type: "deliver", item: i.id, quantity: qty }}>Entregar ao laboratório · +{i.study * qty} pesquisa</ActionButton>}
          {i.sell !== undefined && <ActionButton p={p} act={act} a={{ type: "sell", item: i.id, quantity: qty }}>Vender por {i.sell * qty} créditos</ActionButton>}
        </Detail>
      )}
    </div>
  );
}
