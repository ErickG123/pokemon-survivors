import React, { useEffect, useRef, useState } from "react";
import type { Mode } from "../../../../packages/game-core/src/index";
import { elements, evolution, names, playable, species, moves } from "../../../../packages/game-content/src/index";
import { normalEncounters } from "../../../../packages/game-content/src/encounters";
import { missionProblem, modeProblem, playableWorlds, worldOfRegion } from "../../../../packages/game-content/src/worlds";
import { passiveOf, passiveText } from "../../../../packages/game-content/src/passives";
import { availableMissions, endgameChallenges, npcs, shopCatalog } from "../../../../packages/game-content/src/campaign";
import { applyAction, equippedMove, refundOf, researchBalance, Rejected, type Action, type Profile } from "../../../../packages/contracts/src/index";
import { achievementsCatalog, getAttackProfile } from "../../../../packages/game-content/src/progression-v6";
import { archetypes, chapterOf, places, typeNames } from "../ui-text";
import { Icon, type IconName } from "./Icon";
import { Portrait } from "./Portrait";
import { HabitatReport, ResearchDesk, SupplyPicker, SupplyShop } from "./Preparation";

const modes: [Mode, string, string][] = [
  ["expedition", "Expedição", "Cumpra o contrato e extraia"],
  ["training", "Treino", "Alvo de treino, sem recompensa"],
  ["survivors", "Defesa 3m", "Resista por três minutos"],
  ["endless", "Sem fim", "Até onde a equipe aguentar"],
  ["bossrush", "Guardiões", "Três guardiões em sequência"],
];
const tabs = [
  ["expedition", "Expedição", "flag"],
  ["services", "Base & Serviços", "people"],
  ["research", "Pesquisa", "book"],
  ["bag", "Bolsa & Conquistas", "bag"],
  ["endgame", "Desafios", "trophy"],
] as const satisfies readonly (readonly [string, string, IconName])[];

export function ExpeditionPreparation({
  profile, updateProfile, region, setRegion, mode, setMode, contract, setContract, selectedMissionId, setSelectedMissionId, inspected, setInspected, toggleMember, onStart, onNavigate,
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
  onNavigate: (s: "title" | "collection" | "settings" | "lab" | "online" | "help") => void;
}) {
  const [hubTab, setHubTab] = useState<(typeof tabs)[number][0]>("expedition");
  const [serviceMsg, setServiceMsg] = useState("");
  const [activeNpc, setActiveNpc] = useState(npcs[0].id);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [hubTab]);

  const act = (a: Action) => {
    try {
      updateProfile(applyAction(profile, a));
      const bought = a.type === "buy" && shopCatalog.find((i) => i.id === a.item);
      setServiceMsg(bought ? (bought.service ? "Preparo clínico pronto para a próxima saída" : `Adquirido: ${bought.name}`) : "");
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
  const isLocked = (i: number) => !!places[i].flag && !profile.campaignFlags.includes(places[i].flag!);
  const biome = playableWorlds[region].biome;
  const fauna = [...new Set(normalEncounters.filter((e) => (e.biomes as string[]).includes(biome)).map((e) => e.species))];
  const tech = moves[equippedMove(profile, inspected)],
    passive = passiveOf(inspected);
  const roster = profile.collection.filter((id) => playable.includes(id));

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
              <Icon name={icon} size={18} /> {label}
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
                <button key={p.file} type="button" disabled={isLocked(i)} className={"regionCard " + (region === i ? "selected" : "")} aria-pressed={region === i} onClick={() => choose({ region: i })}>
                  <img src={`/regions/${p.file}.jpg`} alt="" loading="lazy" />
                  <span>
                    <strong>{p.name}</strong>
                    {isLocked(i) ? <small><Icon name="lock" size={12} /> {chapterOf(p.flag)}</small> : <small className="risk" title="Quanto maior o risco, mais vida e dano têm os selvagens" aria-label={`Risco ${p.diff} de 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.diff ? "on" : ""} />)}</small>}
                  </span>
                </button>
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
                <div className="briefRow fauna">
                  <div className="label">Avistamentos</div>
                  <div>{fauna.map((id) => <span key={id} title={names[id]}><Portrait id={id} size={30} /></span>)}</div>
                  {profile.reports.includes(biome) ? <HabitatReport biome={biome} /> : <p className="fine">Um relatório de habitat, na aba Pesquisa, mostra quando e onde cada um aparece.</p>}
                </div>
              )}
            </div>

            <div className="teamColumn">
              <div className="label">Equipe · {profile.team.length}/3</div>
              <div className="members">
                {roster.map((id) => {
                  const slot = profile.team.indexOf(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={slot >= 0 ? "selected" : ""}
                      aria-pressed={slot >= 0}
                      disabled={slot < 0 && profile.team.length >= 3}
                      onFocus={() => setInspected(id)}
                      onMouseEnter={() => setInspected(id)}
                      onClick={() => { setInspected(id); toggleMember(id); }}
                    >
                      <Portrait id={id} size={40} />
                      <strong>{names[id]}</strong>
                      <small>{slot === 0 ? "Líder" : slot > 0 ? "Na equipe" : "Adicionar"}</small>
                    </button>
                  );
                })}
              </div>
              <SupplyPicker p={profile} act={act} training={mode === "training"} />
              <div className="inspectCard">
                <Portrait id={inspected} animated size={64} />
                <div>
                  <strong>{names[inspected]}</strong>
                  <div className="tags">{species(inspected)?.types.map((t) => <span key={t} style={{ "--tone": elements[t] || "#b9ae98" } as React.CSSProperties}>{typeNames[t] || t}</span>)}</div>
                  <span>{archetypes[getAttackProfile(inspected).archetype]} · {tech.name}, poder {tech.power}</span>
                  <small><b>{passive.title}:</b> {passiveText(passive)}</small>
                  {evolution[inspected] && <small>Evolui para {names[evolution[inspected]]} no nível 3 da expedição</small>}
                </div>
              </div>
            </div>
          </div>
        )}

        {hubTab === "services" && (
          <div className="stack">
            <p>
              Créditos disponíveis: <strong>{profile.credits}</strong> ·
              Pesquisa: <strong>{researchBalance(profile)}</strong>
            </p>
            {serviceMsg && <p className="serviceNotice">{serviceMsg}</p>}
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
            <SupplyShop p={profile} act={act} />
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
            <div className="label">
              Bolsa de Suprimentos (Créditos: {profile.credits})
            </div>
            {Object.keys(profile.inventory || {}).length === 0 ? (
              <p>Bolsa vazia. Colete drops em expedições ou compre no Posto de Suprimentos.</p>
            ) : (
              shopCatalog
                .filter((item) => !item.service && (profile.inventory[item.id] || 0) > 0)
                .map((item) => {
                  const qty = profile.inventory[item.id] || 0;
                  const refund = refundOf(item.cost);
                  return (
                    <div className="row itemRow" key={item.id}>
                      <div>
                        <strong>
                          {item.name} ×{qty}
                        </strong>
                        <div className="rowText">
                          {item.description}
                        </div>
                      </div>
                      <button type="button" onClick={() => act({ type: "sell", item: item.id })}>
                        Vender (+{refund} créd.)
                      </button>
                    </div>
                  );
                })
            )}
            <div className="label">
              Conquistas ({(profile.achievements || []).length}/
              {achievementsCatalog.length})
            </div>
            {achievementsCatalog.map((ach) => {
              const unlocked = (profile.achievements || []).includes(ach.id);
              return (
                <div className="row itemRow" key={ach.id}>
                  <div>
                    <strong>
                      {ach.title} {unlocked ? "✓" : ""}
                    </strong>
                    <div className="rowText">
                      {ach.description}
                    </div>
                  </div>
                  <small className={unlocked ? "done" : "locked"}>
                    {unlocked ? ach.rewardLabel : "Bloqueada"}
                  </small>
                </div>
              );
            })}
          </div>
        )}

        {hubTab === "endgame" && (
          <div className="stack">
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
          <button onClick={() => onNavigate("settings")}>Configurações</button>
          <button onClick={() => onNavigate("lab")}>Laboratório</button>
          <button onClick={() => onNavigate("online")}>Cooperação</button>
        </nav>
        <button className="primary" disabled={isLocked(region)} onClick={onStart}>
          {place.enter} <b>→</b>
        </button>
      </footer>
    </section>
  );
}
