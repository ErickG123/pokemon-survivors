import React, { useState } from "react";
import { elements, evolution, names, species, technique } from "../../../../packages/game-content/src/index";
import { getAttackProfile, getCombatProfile } from "../../../../packages/game-content/src/progression-v6";
import type { Profile } from "../../../../packages/contracts/src/index";
import { archetypes, clockText, typeNames } from "../ui-text";
import { Portrait } from "./Portrait";

const outcomes: Record<string, string> = { success: "Extração", defeat: "Derrota", abandon: "Abandono" };
const statNames: [string, string][] = [["hp", "Vida"], ["attack", "Ataque"], ["defense", "Defesa"], ["special-attack", "Atq. esp."], ["special-defense", "Def. esp."], ["speed", "Velocidade"]];

export function CollectionPanel({ profile, updateProfile }: { profile: Profile; updateProfile: (p: Profile) => void }) {
  const [id, setId] = useState(profile.collection[0]);
  const next = evolution[id],
    trainable = !!next && [906, 909, 912].includes(id),
    trained = profile.trained.includes(id);
  const a = species(id)?.stats as Record<string, number> | undefined,
    b = next ? (species(next)?.stats as Record<string, number> | undefined) : undefined;
  const tech = technique(id),
    prof = getCombatProfile(id);
  return (
    <>
      <h2>Coleção</h2>
      <p>{profile.collection.length} espécies registradas · {profile.credits} créditos · {profile.research} de pesquisa</p>
      <div className="dex">
        <div className="dexGrid" role="listbox" aria-label="Espécies">
          {profile.collection.map((n) => (
            <button key={n} role="option" aria-selected={n === id} className={n === id ? "selected" : ""} onClick={() => setId(n)}>
              <Portrait id={n} size={44} />
              <strong>{names[n] || n}</strong>
              {profile.trained.includes(n) && <small>Treinado</small>}
            </button>
          ))}
        </div>
        <article className="dexSheet">
          <header>
            <Portrait id={id} animated size={84} />
            <div>
              <h3>{names[id]}</h3>
              <div className="tags">
                {species(id)?.types.map((t) => <span key={t} style={{ "--tone": elements[t] || "#b9ae98" } as React.CSSProperties}>{typeNames[t] || t}</span>)}
              </div>
              <small>{archetypes[prof.archetype]} · {prof.passiveTitle}</small>
            </div>
          </header>
          <p><b>{tech.name}</b> · {typeNames[tech.type] || tech.type} · poder {tech.power} · alcance {tech.range} m · recarga {tech.cooldown} s<br />Golpe básico · poder {getAttackProfile(id).basicPower} · alcance {getAttackProfile(id).basicRange} m</p>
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
          {trainable && (
            <div className="trainRow">
              <span>{trained ? `Começa as expedições como ${names[next]}.` : `Treinar faz ${names[id]} iniciar cada expedição já como ${names[next]}.`}</span>
              <button disabled={profile.credits < 10 || trained} onClick={() => updateProfile({ ...profile, credits: profile.credits - 10, trained: [...profile.trained, id] })}>
                {trained ? "Treinado" : "Treinar · 10 créditos"}
              </button>
            </div>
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
