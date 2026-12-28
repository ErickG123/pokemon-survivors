import React, { useMemo, useState } from "react";
import { elements, evolution, evolutionsOf, names, species, speciesIds } from "../../../../packages/game-content/src/index";
import { normalEncounters, obtainable } from "../../../../packages/game-content/src/encounters";
import { familyOf, learnsetOf, moves } from "../../../../packages/game-content/src/moves";
import { passiveOf, passiveText } from "../../../../packages/game-content/src/passives";
import { DEX_STUDY, metricOf, type DexEntry, type Progress } from "../../../../packages/contracts/src/index";
import { habitatNames, typeNames } from "../ui-text";
import { Portrait } from "./Portrait";
import { TypeTags } from "./TypeTags";
import { ActionButton, type Act } from "./Preparation";

type State = "unknown" | "seen" | "registered" | "studied";
export const stateOf = (e?: DexEntry): State => (e?.studied ? "studied" : e?.registered ? "registered" : e?.seen ? "seen" : "unknown");
const stateNames: Record<State, string> = { unknown: "Não descoberta", seen: "Avistada", registered: "Registrada", studied: "Estudada" };
const PAGE = 60;
const habitat = new Map(normalEncounters.map((e) => [e.species, e]));

/** Caderno de espécies. Lê os registros; não dá equipe, não captura e não revela o que ainda não foi visto. */
export function Dex({ p, act }: { p: Progress; act: Act }) {
  const [query, setQuery] = useState(""),
    [type, setType] = useState(""),
    [state, setState] = useState<State | "">(""),
    [generation, setGeneration] = useState(0),
    [page, setPage] = useState(0),
    [picked, setPicked] = useState(0);
  // Fora do total comum só entra quem já foi visto: o caderno não entrega que um encontro raro existe.
  const all = useMemo(() => speciesIds.filter((id) => obtainable.has(id) || stateOf(p.dex[id]) !== "unknown"), [p.dex]);
  const list = all.filter((id) => {
    const s = stateOf(p.dex[id]),
      known = s !== "unknown",
      text = query.trim().toLowerCase();
    return (!state || s === state) && (!generation || species(id)!.generation === generation) && (!type || (known && species(id)!.types.includes(type))) && (!text || (known && names[id].toLowerCase().includes(text)) || String(id).includes(text));
  });
  const pages = Math.max(1, Math.ceil(list.length / PAGE)),
    at = Math.min(page, pages - 1),
    id = list.includes(picked) ? picked : list.find((x) => stateOf(p.dex[x]) !== "unknown") || list[0];
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(0); };
  const registered = all.filter((x) => obtainable.has(x) && p.dex[x]?.registered).length,
    seen = all.filter((x) => obtainable.has(x) && stateOf(p.dex[x]) !== "unknown").length;
  return (
    <>
      <h2>Pokédex</h2>
      <div className="dexTotals">
        <span><b>{seen}</b> avistadas</span><span><b>{registered}</b> registradas</span><span><b>{metricOf(p, "studied")}</b> estudadas</span>
        <span className="fine">de {obtainable.size} espécies que vivem nas regiões. Encontros especiais contam à parte.</span>
      </div>
      <div className="filterRow">
        <input type="search" aria-label="Buscar espécie" placeholder="Nome ou número" value={query} onChange={(e) => reset(setQuery)(e.target.value)} />
        <select aria-label="Tipo" value={type} onChange={(e) => reset(setType)(e.target.value)}><option value="">Todos os tipos</option>{Object.keys(elements).map((t) => <option key={t} value={t}>{typeNames[t]}</option>)}</select>
        <select aria-label="Situação" value={state} onChange={(e) => reset(setState)(e.target.value as State | "")}><option value="">Todas as situações</option>{Object.entries(stateNames).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select aria-label="Geração" value={generation} onChange={(e) => reset(setGeneration)(Number(e.target.value))}><option value={0}>Todas as gerações</option>{[...new Set(all.map((x) => species(x)!.generation!))].sort((a, b) => a - b).map((g) => <option key={g} value={g}>Geração {g}</option>)}</select>
      </div>
      <div className="dex dexBook">
        <div>
          <div className="dexGrid" role="listbox" aria-label="Espécies da Pokédex">
            {list.slice(at * PAGE, (at + 1) * PAGE).map((n) => {
              const s = stateOf(p.dex[n]);
              return (
                <button key={n} type="button" role="option" aria-selected={n === id} aria-label={s === "unknown" ? `Número ${n}, não descoberta` : `${names[n]}, ${stateNames[s]}`} className={`dexCard ${s} ${n === id ? "selected" : ""}`} onClick={() => setPicked(n)}>
                  <Portrait id={n} size={40} unknown={s === "unknown"} />
                  <strong>{s === "unknown" ? "?????" : names[n]}</strong>
                  <small>Nº {String(n).padStart(4, "0")}</small>
                </button>
              );
            })}
          </div>
          {!list.length && <p className="emptyState">Nenhuma espécie com esse filtro. Busca por nome e tipo só enxerga quem você já viu.</p>}
          {pages > 1 && <div className="pager"><button type="button" disabled={!at} onClick={() => setPage(at - 1)}>Anterior</button><span>Página {at + 1} de {pages}</span><button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Próxima</button></div>}
        </div>
        {id !== undefined && <DexSheet id={id} p={p} act={act} />}
      </div>
    </>
  );
}

function DexSheet({ id, p, act }: { id: number; p: Progress; act: Act }) {
  const e = p.dex[id],
    s = stateOf(e),
    d = species(id)!,
    home = habitat.get(id),
    reported = home?.biomes.filter((b) => p.reports.includes(b)) || [];
  if (s === "unknown") return <article className="dexSheet"><header><Portrait id={id} size={84} unknown /><div><h3>Nº {String(id).padStart(4, "0")}</h3><small>Não descoberta</small></div></header><p>Ninguém da divisão descreveu esta espécie ainda. Ela aparece no caderno assim que você a avistar em campo.</p></article>;
  const line = [familyOf(id)];
  while (evolution[line[line.length - 1]]) line.push(evolution[line[line.length - 1]]);
  return (
    <article className="dexSheet">
      <header>
        <Portrait id={id} animated size={84} />
        <div><h3>{d.name}</h3><TypeTags id={id} /><small>Nº {String(id).padStart(4, "0")} · {stateNames[s]}</small></div>
      </header>
      <dl className="factRow">
        <div><dt>Encontros</dt><dd>{e.seen}</dd></div><div><dt>Capturas</dt><dd>{e.caught}</dd></div><div><dt>Na coleção agora</dt><dd>{p.collection.includes(id) ? "Sim" : "Não"}</dd></div>
      </dl>
      <h4>Onde vive</h4>
      <p>{!home ? "Só aparece em provas ou encontros especiais." : s === "studied" || reported.length ? `${home.biomes.map((b) => habitatNames[b]).join(", ")}${home.time.length === 1 ? ", só à noite" : ""}${home.zones.includes("fishing") ? "; também sai na linha de pesca" : ""}.` : "Estude a espécie ou compre um relatório de habitat para saber."}</p>
      {s === "seen" ? <p className="fine">Capture e extraia para registrar atributos, golpes e linha evolutiva.</p> : (
        <>
          <h4>Linha evolutiva</h4>
          <div className="lineage">{line.map((n, i) => <React.Fragment key={n}>{i > 0 && <b aria-hidden="true">→</b>}<span className={n === id ? "here" : ""}><Portrait id={n} size={32} unknown={stateOf(p.dex[n]) === "unknown"} />{stateOf(p.dex[n]) === "unknown" ? "?????" : names[n]}</span></React.Fragment>)}</div>
          <p className="fine">{line.length > 1 ? "Em campo, evolui nos níveis 3 e 6 da saída." : "Não evolui no Field Atlas."}{evolutionsOf(id).length > 1 ? " Esta espécie tem mais de um caminho; em campo vale o primeiro." : ""}</p>
          <h4>Em combate</h4>
          <p><b>{passiveOf(id).title}:</b> {passiveText(passiveOf(id))}</p>
          <p>{learnsetOf(id).map((l) => `${moves[l.move].name} (técnica nível ${l.level})`).join(" · ")}</p>
          <h4>Dados da espécie <small>referência PokéAPI, usados no cálculo de dano</small></h4>
          <p className="statLine">{([["hp", "Vida"], ["attack", "Ataque"], ["defense", "Defesa"], ["special-attack", "Atq. esp."], ["special-defense", "Def. esp."], ["speed", "Velocidade"]] as const).map(([k, l]) => <span key={k}>{l} <b>{d.stats[k]}</b></span>)}</p>
          {s === "registered" && <ActionButton p={p} act={act} a={{ type: "annotate", species: id }}>Concluir estudo · {DEX_STUDY} de pesquisa</ActionButton>}
        </>
      )}
    </article>
  );
}
