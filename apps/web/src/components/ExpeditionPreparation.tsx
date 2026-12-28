import React, { useEffect, useRef, useState } from "react";
import { formsOf, type Mode } from "../../../../packages/game-core/src/index";
import { names, moves } from "../../../../packages/game-content/src/index";
import { normalEncounters } from "../../../../packages/game-content/src/encounters";
import { missionProblem, modeProblem, playableWorlds, worldOfRegion } from "../../../../packages/game-content/src/worlds";
import { passiveOf, passiveText } from "../../../../packages/game-content/src/passives";
import { availableMissions, endgameChallenges, npcs } from "../../../../packages/game-content/src/campaign";
import { item } from "../../../../packages/game-content/src/items";
import { placeVenture, requirementText, ventures } from "../../../../packages/game-content/src/ventures";
import { applyAction, equippedMove, researchBalance, Rejected, startForm, type Action, type Profile } from "../../../../packages/contracts/src/index";
import { getAttackProfile } from "../../../../packages/game-content/src/progression-v6";
import { archetypes, chapterOf, lockOf, places, rewardText } from "../ui-text";
import { AchievementsPanel, claimable } from "./AchievementsPanel";
import { Icon, type IconName } from "./Icon";
import { ItemIcon } from "./ItemIcon";
import { Bag, Shop } from "./Market";
import { Portrait } from "./Portrait";
import { ClinicDesk, HabitatReport, ResearchDesk, SupplyPicker } from "./Preparation";
import { TypeTags } from "./TypeTags";

const modes: [Mode, string, string][] = [
  ["expedition", "Expedição", "Cumpra o contrato e extraia"],
  ["training", "Treino", "Alvo de treino, sem recompensa"],
  ["survivors", "Defesa 3m", "Resista por três minutos"],
  ["endless", "Sem fim", "Até onde a equipe aguentar"],
  ["bossrush", "Guardiões", "Três guardiões em sequência"],
];
const tabs = [
  ["expedition", "Expedição", "flag"],
  ["services", "Serviços", "people"],
  ["bag", "Bolsa", "bag"],
  ["research", "Pesquisa", "book"],
  ["achievements", "Conquistas", "trophy"],
  ["endgame", "Desafios", "map"],
] as const satisfies readonly (readonly [string, string, IconName])[];

export function ExpeditionPreparation({
  profile, updateProfile, region, setRegion, mode, setMode, contract, setContract, selectedMissionId, setSelectedMissionId, inspected, setInspected, toggleMember, onStart, onNavigate, eventId, setEventId, assist, setAssist,
}: {
  profile: Profile;
  updateProfile: (p: Profile) => void;
  region: number;
  setRegion: (v: number) => void;
  mode: Mode;
  setMode: (v: Mode) => void;
  contract: "research" | "defense";
  setContract: (v: "research" | "defense") => void;
  selectedMissionId: string | undefined;
  setSelectedMissionId: (id: string | undefined) => void;
  inspected: number;
  setInspected: (id: number) => void;
  toggleMember: (id: number) => void;
  onStart: () => void;
  eventId: string | undefined;
  assist: boolean;
  setAssist: (v: boolean) => void;
  setEventId: (id: string | undefined) => void;
  onNavigate: (s: "title" | "dex" | "collection" | "settings" | "lab" | "online" | "help") => void;
}) {
  const [hubTab, setHubTab] = useState<(typeof tabs)[number][0]>("expedition");
  const [serviceMsg, setServiceMsg] = useState("");
  const [search, setSearch] = useState("");
  const [activeNpc, setActiveNpc] = useState(npcs[0].id);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [hubTab]);

  const act = (a: Action) => {
    try {
      updateProfile(applyAction(profile, a));
      const n = "quantity" in a && a.quantity && a.quantity > 1 ? ` ×${a.quantity}` : "",
        named = "item" in a ? item(a.item || "")?.name : "";
      setServiceMsg(
        a.type === "buy" ? (a.item === "clinic_prep" ? "Preparo clínico pronto para a próxima saída" : `Adquirido: ${named}${n}`)
        : a.type === "sell" ? `Vendido: ${named}${n}`
        : a.type === "deliver" ? `Entregue ao laboratório: ${named}${n}`
        : a.type === "gear" ? "Equipamento atualizado"
        : a.type === "claim" ? "Recompensa resgatada" : "",
      );
    } catch (e) {
      if (!(e instanceof Rejected)) throw e;
      setServiceMsg(e.message);
    }
  };
  const [dropped, setDropped] = useState("");
  /** Região, modo e contrato mudam por aqui: se a combinação deixar de cumprir a missão, ela sai da seleção. */
  const choose = (to: { region?: number; mode?: Mode; contract?: "research" | "defense" }) => {
    const next = { region, mode, contract, ...to };
    // Entrar na base com um modo de combate volta para a pesquisa; o contrário nem é oferecido.
    if (modeProblem(playableWorlds[next.region].biome, next.mode, next.contract)) Object.assign(next, { mode: "expedition", contract: "research" });
    setRegion(next.region);
    setMode(next.mode);
    setContract(next.contract);
    setEventId(undefined);
    const problem = selectedMissionId && missionProblem(selectedMissionId, { seed: playableWorlds[next.region].seed, mode: next.mode, contract: next.contract }, profile.campaignFlags);
    if (problem) {
      setDropped(`${openMissions.find((m) => m.id === selectedMissionId)?.title} saiu da seleção. ${problem}. Esta saída é um contrato livre.`);
      setSelectedMissionId(undefined);
    }
  };
  const openMissions = availableMissions(profile.campaignFlags);
  const hasEndgame = profile.campaignFlags.includes("ch5_cleared");
  const npc = npcs.find((n) => n.id === activeNpc) || npcs[0];
  const place = places[region] || places[0];
  const isLocked = (i: number) => !!lockOf(places[i], profile.campaignFlags);
  const event = ventures.find((v) => v.id === eventId),
    incursion = event || placeVenture(place.file);
  const biome = playableWorlds[region].biome;
  const fauna = normalEncounters.filter((e) => (e.biomes as string[]).includes(biome)).map((e) => e.species),
    sighted = fauna.filter((id) => profile.dex[id]?.seen);
  const tech = moves[equippedMove(profile, inspected)],
    passive = passiveOf(inspected);
  const roster = profile.collection.filter((id) => names[id]),
    wanted = search.trim().toLowerCase(),
    shown = roster.filter((id) => !wanted || names[id].toLowerCase().includes(wanted)),
    ready = claimable(profile).length;

  return (
    <section className="panel hub prepShell paper">
      <header className="prepHeader">
        <div>
          <div className="eyebrow">Base Âmbar</div>
          <h2>Preparar expedição</h2>
        </div>
        <div className="prepTabs" role="tablist" aria-label="Seções da base">
          {tabs.map(([id, label, icon]) => (
            <button key={id} role="tab" aria-selected={hubTab === id} className={hubTab === id ? "selected" : ""} onClick={() => setHubTab(id)}>
              <Icon name={icon} size={18} /> {label}{id === "achievements" && ready > 0 && <i className="badge" aria-label={`${ready} para resgatar`}>{ready}</i>}
            </button>
          ))}
        </div>
        <div className="wallet">
          <span><Icon name="coin" size={18} /> {profile.credits}<small> créditos</small></span>
          <span><Icon name="book" size={18} /> {researchBalance(profile)}<small> pesquisa</small></span>
        </div>
      </header>
      <div className="prepBody" ref={body}>
        {hubTab === "expedition" && (
          <div className="prepSpread">
            <div className="regionList" aria-label="Regiões">
              {places.map((p, i) => (
                <React.Fragment key={p.file}>
                {i === 0 && <div className="label">Regiões</div>}
                {p.file === "memorial" && <div className="label">Incursões</div>}
                <button type="button" disabled={isLocked(i)} className={"regionCard " + (region === i ? "selected" : "")} aria-pressed={region === i} onClick={() => choose({ region: i })}>
                  <img src={`/regions/${p.file}.jpg`} alt="" loading="lazy" />
                  <span>
                    <strong>{p.name}</strong>
                    {isLocked(i) ? <small><Icon name="lock" size={12} /> {lockOf(p, profile.campaignFlags)}</small> : <small className="risk" title="Quanto maior o risco, mais vida e dano têm os selvagens" aria-label={`Risco ${p.diff} de 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.diff ? "on" : ""} />)}</small>}
                  </span>
                </button>
                </React.Fragment>
              ))}
            </div>

            <div className="briefing">
              <figure>
                <img src={`/regions/${place.file}.jpg`} alt={`Vista de ${place.name.replace(" (Segura)", "")}`} />
                <figcaption>
                  <strong>{place.biome}</strong>
                  <span>{place.blurb}</span>
                </figcaption>
              </figure>
              {incursion && (
                <div className={"briefRow ventureCard " + incursion.kind}>
                  <div className="label">{event ? `Evento · ${event.title}` : incursion.title}{profile.clears[incursion.id] ? ` · concluída ${profile.clears[incursion.id]}×` : ""}</div>
                  <p>{incursion.summary}</p>
                  <ol>{incursion.stages.map((s) => <li key={s.id}>{s.title}</li>)}</ol>
                  <p className="fine">{profile.clears[incursion.id] ? "Repetir rende o baú de incursão." : `Primeira conclusão: ${rewardText(incursion.first)}.`}{event?.cost ? ` Começar gasta ${event.cost.quantity} × ${item(event.cost.item)?.name}.` : ""}</p>
                  {event && <button type="button" className="quiet" onClick={() => setEventId(undefined)}>Sair do evento</button>}
                </div>
              )}
              <div className="briefRow">
                <div className="label">Contrato</div>
                <div className="pillRow">
                  {modes.map(([m, label, hint]) => (
                    <button key={m} type="button" title={modeProblem(biome, m) || hint} disabled={!!modeProblem(biome, m)} className={mode === m ? "selected" : ""} aria-pressed={mode === m} onClick={() => choose({ mode: m })}>{label}</button>
                  ))}
                </div>
                {mode === "expedition" ? (
                  <div className="pillRow">
                    <button type="button" className={contract === "research" ? "selected" : ""} aria-pressed={contract === "research"} onClick={() => choose({ contract: "research" })}>Pesquisa · Ruína</button>
                    <button type="button" disabled={!!modeProblem(biome, mode, "defense")} title={modeProblem(biome, mode, "defense")} className={contract === "defense" ? "selected" : ""} aria-pressed={contract === "defense"} onClick={() => choose({ contract: "defense" })}>Combate · 5 alvos</button>
                  </div>
                ) : <p className="fine">{modes.find(([m]) => m === mode)?.[2]}</p>}
              </div>
              <div className="briefRow">
                <div className="label">Missão de Campanha ({profile.completedMissions.length}/5)</div>
                <div className="pillRow">
                  <button type="button" className={!selectedMissionId ? "selected" : ""} aria-pressed={!selectedMissionId} onClick={() => { setSelectedMissionId(undefined); setDropped(""); }}>Contrato livre</button>
                  {openMissions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      title={m.summary}
                      className={selectedMissionId === m.id ? "selected" : ""}
                      aria-pressed={selectedMissionId === m.id}
                      onClick={() => {
                        setSelectedMissionId(m.id);
                        setMode("expedition");
                        setContract(m.contract);
                        setRegion(worldOfRegion(m.regionId));
                        setDropped("");
                      }}
                    >
                      {m.title}{profile.completedMissions.includes(m.id) ? " ✓" : ""}
                    </button>
                  ))}
                </div>
                {selectedMissionId && <p className="fine">{openMissions.find((m) => m.id === selectedMissionId)?.summary}</p>}
                {dropped && !selectedMissionId && <p className="serviceNotice" role="status">{dropped}</p>}
              </div>
              {fauna.length > 0 && (
                <div className="briefRow">
                  <div className="label">Fauna · você avistou {sighted.length} de {fauna.length} espécies do habitat</div>
                  <div className="faces">{sighted.slice(0, 14).map((id) => <span key={id} title={names[id]}><Portrait id={id} size={30} /></span>)}{sighted.length > 14 && <small>+{sighted.length - 14}</small>}</div>
                  {profile.reports.includes(biome) ? <details><summary>Relatório de habitat</summary><HabitatReport biome={biome} /></details> : <p className="fine">A cada saída, parte dessa fauna aparece. O relatório de habitat, na aba Pesquisa, diz quem é raro e quem só sai à noite.</p>}
                </div>
              )}
            </div>

            <div className="teamColumn">
              <div className="label">Equipe · {profile.team.length}/3</div>
              <div className="teamSlots">
                {[0, 1, 2].map((slot) => {
                  const id = profile.team[slot];
                  return id ? (
                    <button key={slot} type="button" aria-label={`Tirar ${names[id]} da equipe`} title={profile.team.length > 1 ? "Clique para tirar da equipe" : "A equipe precisa de alguém"} onMouseEnter={() => setInspected(id)} onFocus={() => setInspected(id)} onClick={() => toggleMember(id)}>
                      <Portrait id={startForm(profile, id)} size={44} /><strong>{names[id]}</strong><small>{slot === 0 ? "Líder" : "Na equipe"}</small>
                    </button>
                  ) : <span key={slot} className="empty">Vaga</span>;
                })}
              </div>
              {roster.length > 9 && <input type="search" aria-label="Buscar na coleção" placeholder="Buscar na coleção" value={search} onChange={(e) => setSearch(e.target.value)} />}
              <div className="members">
                {shown.filter((id) => !profile.team.includes(id)).map((id) => (
                  <button key={id} type="button" disabled={profile.team.length >= 3} onFocus={() => setInspected(id)} onMouseEnter={() => setInspected(id)} onClick={() => { setInspected(id); toggleMember(id); }}>
                    <Portrait id={id} size={36} />
                    <strong>{names[id]}</strong>
                    <small>Adicionar</small>
                  </button>
                ))}
              </div>
              {place.diff >= 3 && mode !== "training" && profile.team.length < 3 && <p className="serviceNotice warn" role="status">Risco {place.diff}: leve três criaturas. Sozinho, um erro termina a saída.</p>}
              <div className="paceRow">
                <label className="switchRow"><input type="checkbox" aria-label="Ritmo tranquilo" checked={assist} onChange={(e) => setAssist(e.target.checked)} /><span><b>Ritmo tranquilo</b><small>Metade do dano e avisos mais longos; 30% menos créditos e pesquisa.</small></span></label>
                <label className="switchRow"><input type="checkbox" aria-label="Decidir cada evolução" checked={!profile.settings.autoEvolve} onChange={(e) => updateProfile({ ...profile, settings: { ...profile.settings, autoEvolve: !e.target.checked } })} /><span><b>Decidir cada evolução</b><small>Você escolhe a hora em campo.</small></span></label>
              </div>
              <SupplyPicker p={profile} act={act} training={mode === "training"} />
              <div className="inspectCard">
                <Portrait id={inspected} animated size={64} />
                <div>
                  <strong>{names[inspected]}</strong>
                  <TypeTags id={inspected} />
                  <span>{archetypes[getAttackProfile(inspected).archetype]} · {tech.name}, poder {tech.power}</span>
                  <small><b>{passive.title}:</b> {passiveText(passive)}</small>
                  {startForm(profile, inspected) !== inspected && <small>Sai como {names[startForm(profile, inspected)]}</small>}
                  {formsOf(startForm(profile, inspected)).length > 0 && <small>Evolui para {formsOf(startForm(profile, inspected)).map((n) => names[n]).join(" ou ")} no nível 3 da saída</small>}
                  {profile.gear[inspected] && <small><b>{item(profile.gear[inspected])?.name}</b> equipado</small>}
                </div>
              </div>
            </div>
          </div>
        )}

        {hubTab === "services" && (
          <div className="stack">
            {serviceMsg && <p className="serviceNotice" role="status">{serviceMsg}</p>}
            <div className="pillRow">
              {npcs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={activeNpc === n.id ? "selected" : ""}
                  onClick={() => setActiveNpc(n.id)}
                >
                  {n.name}
                </button>
              ))}
            </div>
            <div className="npcCard">
              <div>
                <strong>
                  {npc.name} · {npc.role}
                </strong>
                <span>{npc.greeting}</span>
                {npc.lines
                  .filter(
                    (l) =>
                      !l.requiresFlag ||
                      profile.campaignFlags.includes(l.requiresFlag),
                  )
                  .map((l, idx) => (
                    <small key={idx}>“{l.text}”</small>
                  ))}
              </div>
            </div>
            {npc.service === "clinic" ? <ClinicDesk p={profile} act={act} /> : <Shop p={profile} act={act} />}
          </div>
        )}

        {hubTab === "research" && (
          <div className="stack">
            {serviceMsg && <p className="serviceNotice">{serviceMsg}</p>}
            <ResearchDesk p={profile} act={act} species={roster} />
          </div>
        )}

        {hubTab === "bag" && (
          <div className="stack">
            {serviceMsg && <p className="serviceNotice" role="status">{serviceMsg}</p>}
            <Bag p={profile} act={act} />
          </div>
        )}

        {hubTab === "achievements" && (
          <div className="stack">
            {serviceMsg && <p className="serviceNotice" role="status">{serviceMsg}</p>}
            <AchievementsPanel p={profile} act={act} />
          </div>
        )}

        {hubTab === "endgame" && (
          <div className="stack">
            <div className="label">Encontros especiais</div>
            {ventures.filter((v) => v.kind === "event").map((v) => {
              const missing = v.requires.find((f) => !profile.campaignFlags.includes(f)),
                have = v.cost ? profile.inventory[v.cost.item] || 0 : 0,
                short = v.cost && have < v.cost.quantity;
              return (
                <div className="row itemRow" key={v.id}>
                  {v.cost && <ItemIcon id={v.cost.item} size={46} />}
                  <div>
                    <strong>{missing ? "Pista sem explicação" : v.title}{profile.clears[v.id] ? ` · resolvido ${profile.clears[v.id]}×` : ""}</strong>
                    <div className="rowText">{missing ? v.clue : v.summary}{!missing && v.cost ? ` Tem ${have} de ${v.cost.quantity} ${item(v.cost.item)?.name}.` : ""} Também em cooperação: quem chama paga o material e só leva a criatura quem a contiver.</div>
                  </div>
                  <button type="button" disabled={!!missing || !!short} onClick={() => { choose({ mode: "expedition", contract: "research", region: places.findIndex((p) => p.file === v.world) }); setEventId(v.id); setHubTab("expedition"); }}>
                    {missing ? requirementText(missing) : short ? "Faltam materiais" : "Preparar"}
                  </button>
                </div>
              );
            })}
            <div className="label">Desafios</div>
            <p>
              {hasEndgame
                ? "Desafios pós-campanha desbloqueados após concluir o Observatório Esquecido."
                : "Conclua os 5 capítulos da campanha para liberar os desafios avançados."}
            </p>
            {endgameChallenges.map((c) => {
              const unlocked = profile.campaignFlags.includes(c.requiresFlag),
                done = profile.completedChallenges.includes(c.id);
              return (
                <div className="row itemRow" key={c.id}>
                  <div>
                    <strong>{c.title}{done ? " ✓" : ""}</strong>
                    <div className="rowText">
                      {c.description} {done ? "Bônus já recebido." : `Primeira vitória: +${c.bonusCredits} créditos.`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      choose({ mode: c.mode, region: worldOfRegion(c.regionId) });
                      setHubTab("expedition");
                    }}
                  >
                    {unlocked ? "Selecionar" : chapterOf(c.requiresFlag)}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <footer className="prepFooter">
        <nav className="prepNav">
          <button onClick={() => onNavigate("title")}>Voltar</button>
          <button onClick={() => onNavigate("help")}>Manual</button>
          <button onClick={() => onNavigate("collection")}>Coleção</button>
          <button onClick={() => onNavigate("dex")}>Pokédex</button>
          <button onClick={() => onNavigate("settings")}>Configurações</button>
          <button onClick={() => onNavigate("lab")}>Laboratório</button>
          <button onClick={() => onNavigate("online")}>Cooperação</button>
        </nav>
        <button className="primary" disabled={isLocked(region)} onClick={onStart}>
          {isLocked(region) ? lockOf(place, profile.campaignFlags) : event ? `Começar ${event.title}` : place.enter} <b>→</b>
        </button>
      </footer>
    </section>
  );
}
