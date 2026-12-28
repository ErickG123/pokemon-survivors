import React from "react";
import { elements, names } from "../../../../packages/game-content/src/index";
import { shopCatalog, supply } from "../../../../packages/game-content/src/campaign";
import { normalEncounters, type Habitat } from "../../../../packages/game-content/src/encounters";
import { learnsetOf, MAX_LEVEL, moves, xpForLevel } from "../../../../packages/game-content/src/moves";
import { reportCost } from "../../../../packages/game-content/src/worlds";
import {
  applyAction, carried, equippedMove, knownMoves, memberMeta, Rejected, researchBalance, STUDY, type Action, type Progress,
} from "../../../../packages/contracts/src/index";
import { decimal, typeNames } from "../ui-text";
import { Portrait } from "./Portrait";

/** Executa uma ação no save local ou na conta online; quem usa não precisa saber qual. */
export type Act = (a: Action) => void;
/** Motivo da recusa, calculado pela própria regra. */
export function refusal(p: Progress, a: Action): string | undefined {
  try {
    applyAction(p, a);
  } catch (e) {
    if (e instanceof Rejected) return e.message;
    throw e;
  }
}
export function ActionButton({ p, act, a, children, className }: { p: Progress; act: Act; a: Action; children: React.ReactNode; className?: string }) {
  const why = refusal(p, a);
  return (
    <span className="actWrap">
      <button type="button" className={className} disabled={!!why} title={why} onClick={() => act(a)}>{children}</button>
      {why && <small>{why}</small>}
    </span>
  );
}

/** O que vai na mochila desta saída. */
export function SupplyPicker({ p, act, training = false }: { p: Progress; act: Act; training?: boolean }) {
  const owned = shopCatalog.filter((i) => p.inventory[i.id]);
  return (
    <div className="supplies" role="group" aria-label="Suprimentos desta saída">
      <div className="label">Levar nesta saída</div>
      {training && <p className="fine">Treino livre não leva nem gasta suprimentos.</p>}
      {!owned.length && <p className="fine">Nada no estoque. Compre no Posto de Suprimentos ou colete em campo.</p>}
      {!training && owned.map((i) => {
        const n = carried(p, i.id),
          set = (quantity: number) => act({ type: "carry", item: i.id, quantity });
        return (
          <div key={i.id} className="supplyRow" title={i.description}>
            <span><strong>{i.name}</strong><small>{p.inventory[i.id]} no estoque · até {i.carryMax} por saída</small></span>
            <span className="stepper">
              <button type="button" aria-label={`Levar menos: ${i.name}`} disabled={n <= 0} onClick={() => set(n - 1)}>−</button>
              <b aria-label={`${i.name}: ${n} na mochila`}>{n}</b>
              <button type="button" aria-label={`Levar mais: ${i.name}`} disabled={n >= Math.min(i.carryMax, p.inventory[i.id])} onClick={() => set(n + 1)}>+</button>
            </span>
          </div>
        );
      })}
      {!training && owned.length > 0 && <p className="fine">O que você levar é gasto na partida.</p>}
    </div>
  );
}

export function SupplyShop({ p, act, only }: { p: Progress; act: Act; only?: string }) {
  const prep = supply("clinic_prep")!;
  return (
    <>
      {only !== "supply" && <div className="row itemRow">
        <div>
          <strong>Clínica de Campo · {prep.name}{p.inventory.clinic_prep ? " · pronto" : ""}</strong>
          <div className="rowText">A equipe sempre sai com a vida cheia. {prep.description}</div>
        </div>
        <ActionButton p={p} act={act} a={{ type: "buy", item: prep.id }}>Fazer preparo · {prep.cost} créditos</ActionButton>
      </div>}
      {only !== "clinic" && <div className="label">Posto de Suprimentos</div>}
      {only !== "clinic" && <div className="stack">
        {shopCatalog.filter((i) => !i.service).map((i) => (
          <div className="row itemRow" key={i.id}>
            <div>
              <strong>{i.name} · {p.inventory[i.id] || 0} no estoque</strong>
              <div className="rowText">{i.description} Até {i.carryMax} por saída.</div>
            </div>
            <ActionButton p={p} act={act} a={{ type: "buy", item: i.id }}>{i.cost} créd.</ActionButton>
          </div>
        ))}
      </div>}
    </>
  );
}

/** Golpes da linha: conhecidos, bloqueados e o equipado, lado a lado. */
export function MovePicker({ p, act, id }: { p: Progress; act: Act; id: number }) {
  const meta = memberMeta(p, id),
    known = knownMoves(p, id),
    using = equippedMove(p, id),
    next = meta.level < MAX_LEVEL ? xpForLevel(meta.level + 1) : 0;
  return (
    <div className="moves">
      <div className="label">Técnica · nível {meta.level}{next ? ` · ${meta.permanentXp}/${next} de experiência` : " · máximo"}</div>
      <table className="compare">
        <thead><tr><th>Golpe</th><th>Poder</th><th>Alcance</th><th>Recarga</th><th /></tr></thead>
        <tbody>
          {learnsetOf(id).map(({ level, move }) => {
            const m = moves[move],
              has = known.includes(move);
            return (
              <tr key={move} className={has ? "" : "lockedMove"}>
                <td>
                  <b style={{ "--tone": elements[m.type] } as React.CSSProperties}>{m.name}</b>
                  <small>{typeNames[m.type] || m.type} · {m.category === "physical" ? "Físico" : "Especial"} · {m.text}</small>
                </td>
                <td>{m.power}</td><td>{decimal(m.range)} m</td><td>{decimal(m.cooldown)} s</td>
                <td>
                  <button type="button" disabled={!has || using === move} onClick={() => act({ type: "equip", species: id, move })}>
                    {using === move ? "Equipado" : has ? "Equipar" : `Nível ${level}`}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const habitats: [Habitat, string][] = [["forest", "Floresta"], ["coast", "Costa"], ["caldera", "Caldeira"], ["observatory", "Observatório"]];
const rarities: Record<string, string> = { common: "Comum", uncommon: "Incomum", rare: "Raro" };
const zones: Record<string, string> = { trail: "trilhas", grove: "mata", shore: "orla" };
/** Relatório comprado: quem aparece, com que frequência e em que condição. Lê a mesma tabela dos encontros. */
export function HabitatReport({ biome }: { biome: string }) {
  return (
    <ul className="report">
      {normalEncounters.filter((e) => (e.biomes as string[]).includes(biome)).map((e) => (
        <li key={e.species}>
          <Portrait id={e.species} size={28} />
          <span>
            <b>{names[e.species]}</b> · {rarities[e.rarity]}
            <small>
              {e.zones.map((z) => zones[z]).join(" e ")}
              {e.time.length === 1 ? ", só de dia" : ", dia e noite"}
              {e.weather.length === 1 ? ", sem chuva" : ""}
              {e.minLevel > 1 ? `, a partir do nível ${e.minLevel} da saída` : ""}
            </small>
          </span>
        </li>
      ))}
    </ul>
  );
}
export function ResearchDesk({ p, act, species }: { p: Progress; act: Act; species: number[] }) {
  return (
    <>
      <p>Saldo de pesquisa: <strong>{researchBalance(p)}</strong> · Total acumulado: <strong>{p.research}</strong></p>
      <p className="fine">Toda saída rende pesquisa; missões e o Tônico somam mais. O total é o seu histórico e não diminui quando o saldo é usado.</p>
      <div className="label">Relatórios de habitat</div>
      <div className="stack">
        {habitats.map(([biome, label]) => (
          <div className="row itemRow" key={biome}>
            <div>
              <strong>{label}</strong>
              {p.reports.includes(biome) ? <HabitatReport biome={biome} /> : <div className="rowText">Revela raridade, lugar, horário e clima de cada espécie comum da região.</div>}
            </div>
            {!p.reports.includes(biome) && <ActionButton p={p} act={act} a={{ type: "report", biome }}>Concluir · {reportCost[biome]} pesquisa</ActionButton>}
          </div>
        ))}
      </div>
      <div className="label">Estudo de técnica</div>
      <div className="stack">
        {species.map((id) => {
          const m = memberMeta(p, id),
            next = learnsetOf(id).find((l) => !knownMoves(p, id).includes(l.move));
          return (
            <div className="row itemRow" key={id}>
              <div>
                <strong>{names[id]} · nível {m.level}</strong>
                <div className="rowText">+{STUDY.xp} de experiência. {next ? `Aprende ${moves[next.move].name} no nível ${next.level}.` : "Já conhece todos os golpes da linha."}</div>
              </div>
              {/* Sem golpe a aprender o nível não muda nada; não vendemos isso. */}
              {next && <ActionButton p={p} act={act} a={{ type: "study", species: id }}>Estudar · {STUDY.cost} pesquisa</ActionButton>}
            </div>
          );
        })}
      </div>
    </>
  );
}
