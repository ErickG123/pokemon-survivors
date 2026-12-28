import React, { useState } from "react";
import { elements, evolution, names, species } from "../../../../packages/game-content/src/index";
import { getAttackProfile } from "../../../../packages/game-content/src/progression-v6";
import { passiveOf, passiveText } from "../../../../packages/game-content/src/passives";
import { applyAction, MASTER_LEVEL, memberMeta, nextForms, researchBalance, startForm, trainCost, type Profile } from "../../../../packages/contracts/src/index";
import { archetypes, clockText, decimal, typeNames } from "../ui-text";
import { Portrait } from "./Portrait";
import { ActionButton, GearPicker, MovePicker, refusal, type Act } from "./Preparation";
import { TypeTags } from "./TypeTags";

const outcomes: Record<string, string> = { success: "Extração", defeat: "Derrota", abandon: "Abandono" };
const statNames: [string, string][] = [["hp", "Vida"], ["attack", "Ataque"], ["defense", "Defesa"], ["special-attack", "Atq. esp."], ["special-defense", "Def. esp."], ["speed", "Velocidade"]];

export function CollectionPanel({ profile, updateProfile }: { profile: Profile; updateProfile: (p: Profile) => void }) {
  const [picked, setId] = useState(profile.collection[0]),
    [query, setQuery] = useState(""),
    [type, setType] = useState("");
  const list = profile.collection.filter((n) => species(n) && (!type || species(n)!.types.includes(type)) && names[n].toLowerCase().includes(query.trim().toLowerCase())),
    id = list.includes(picked) || !list.length ? picked : list[0];
  const next = profile.paths[id] || evolution[id],
    last = next ? profile.paths[next] || evolution[next] : undefined,
    split = [id, next].filter((n): n is number => !!n && nextForms(n).length > 1),
    trained = profile.trained.includes(id),
    mastered = profile.mastered.includes(id);
  const a = species(id)?.stats as Record<string, number> | undefined,
    b = next ? (species(next)?.stats as Record<string, number> | undefined) : undefined;
  const passive = passiveOf(id),
    // Os botões já vêm desabilitados quando a regra recusaria.
    act: Act = (a) => refusal(profile, a) || updateProfile(applyAction(profile, a));
  return (
    <>
      <h2>Coleção</h2>
      <p>{profile.collection.length} criaturas com você · {profile.credits} créditos · {researchBalance(profile)} de pesquisa disponível</p>
      <div className="dex">
        <div>
        {profile.collection.length > 6 && <div className="filterRow">
          <input type="search" aria-label="Buscar criatura" placeholder="Buscar" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Tipo" value={type} onChange={(e) => setType(e.target.value)}><option value="">Todos os tipos</option>{Object.keys(elements).map((t) => <option key={t} value={t}>{typeNames[t]}</option>)}</select>
        </div>}
        <div className="dexGrid" role="listbox" aria-label="Espécies">
          {list.map((n) => (
            <button key={n} role="option" aria-selected={n === id} className={n === id ? "selected" : ""} onClick={() => setId(n)}>
              <Portrait id={n} size={44} />
              <strong>{names[n] || n}</strong>
              {profile.mastered.includes(n) ? <small>Dominado</small> : profile.trained.includes(n) && <small>Treinado</small>}
            </button>
          ))}
        </div>
        </div>
        <article className="dexSheet">
          <header>
            <Portrait id={id} animated size={84} />
            <div>
              <h3>{names[id]}</h3>
              <TypeTags id={id} />
              <small>{archetypes[getAttackProfile(id).archetype]} · {passive.title}</small>
            </div>
          </header>
          <p><b>{passive.title}:</b> {passiveText(passive)}<br />Golpe básico · poder {getAttackProfile(id).basicPower} · alcance {decimal(getAttackProfile(id).basicRange)} m</p>
          <MovePicker p={profile} act={act} id={id} />
          <GearPicker p={profile} act={act} id={id} />
          {a && (
            <table className="compare">
              <thead><tr><th>Atributo</th><th>{names[id]}</th>{b && <th>{names[next]}</th>}</tr></thead>
              <tbody>
                {statNames.map(([k, label]) => (
                  <tr key={k}>
                    <td>{label}</td>
                    <td><i style={{ width: Math.min(100, a[k] / 1.6) + "%" }} />{a[k]}</td>
                    {b && <td className={b[k] > a[k] ? "up" : ""}><i style={{ width: Math.min(100, b[k] / 1.6) + "%" }} />{b[k]}{b[k] > a[k] ? ` (+${b[k] - a[k]})` : ""}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {next && (
            <section className="lineCard">
              <h4>Evolução</h4>
              <div className="lineage">{[id, next, last].filter((n): n is number => !!n).map((n, i) => <React.Fragment key={n}>{i > 0 && <b aria-hidden="true">→</b>}<span className={n === startForm(profile, id) ? "here" : ""}><Portrait id={n} size={36} />{names[n]}</span></React.Fragment>)}</div>
              {split.map((from) => (
                <div key={from} className="pathRow" role="group" aria-label={`Caminho de ${names[from]}`}>
                  <span><b>{names[from]} tem {nextForms(from).length} caminhos.</b><small>O escolhido vale para treino e domínio. Em campo, a escolha é feita na hora.</small></span>
                  {nextForms(from).map((to) => (
                    <button key={to} type="button" aria-pressed={(profile.paths[from] || evolution[from]) === to} className={(profile.paths[from] || evolution[from]) === to ? "selected" : ""} onClick={() => act({ type: "path", species: from, to })}><Portrait id={to} size={30} /> {names[to]}</button>
                  ))}
                </div>
              ))}
              <p>Hoje sai como <b>{names[startForm(profile, id)]}</b>. Em campo, evolui nos níveis 3 e 6 <b>da saída</b>, que é outro contador: o nível de técnica acima só libera golpes.</p>
              <div className="trainRow">
                <span><b>Treinar</b><small>Sai sempre já como {names[next]}.</small></span>
                {trained ? <span className="done">Treinado</span> : <ActionButton p={profile} act={act} a={{ type: "train", species: id }}>Treinar · {trainCost(id)} créditos</ActionButton>}
              </div>
              {last && (
                <div className="trainRow">
                  <span><b>Dominar</b><small>Sai já como {names[last]}. Exige treino, técnica nível {MASTER_LEVEL} (está em {memberMeta(profile, id).level}) e 1 Cristal de Linhagem (tem {profile.inventory.lineage_crystal || 0}).</small></span>
                  {mastered ? <span className="done">Dominado</span> : <ActionButton p={profile} act={act} a={{ type: "master", species: id }}>Usar cristal</ActionButton>}
                </div>
              )}
            </section>
          )}
        </article>
      </div>
      <h3>Últimas expedições</h3>
      {profile.history.length === 0 && <p>Nenhuma expedição concluída ainda.</p>}
      {profile.history.length > 0 && (
        <ul className="history">
          {profile.history.slice(0, 8).map((h) => (
            <li key={h.id}><b className={h.outcome}>{outcomes[h.outcome]}</b> {h.contract === "research" ? "Pesquisa" : "Combate"} · {clockText(h.ticks)} · {h.defeated} derrotados</li>
          ))}
        </ul>
      )}
    </>
  );
}
