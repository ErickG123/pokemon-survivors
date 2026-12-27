import React, { useEffect, useRef, useState } from "react";
import type { Mode } from "../../../../packages/game-core/src/index";
import { elements, evolution, names, playable, species, technique } from "../../../../packages/game-content/src/index";
import { normalEncounters } from "../../../../packages/game-content/src/encounters";
import { regions, isRegionUnlocked } from "../../../../packages/game-content/src/world-graph";
import { availableMissions, endgameChallenges, npcs, shopCatalog } from "../../../../packages/game-content/src/campaign";
import { purchaseItem, sellItem, type Profile } from "../../../../packages/contracts/src/index";
import { achievementsCatalog, getCombatProfile } from "../../../../packages/game-content/src/progression-v6";
import { archetypes, chapterOf, places, typeNames } from "../ui-text";
import { Icon, type IconName } from "./Icon";
import { Portrait } from "./Portrait";

/** Índice da região jogável de cada missão. */
const missionPlace: Record<string, number> = { "forest-01": 0, "forest-north": 1, "coast-01": 3, "caldera-01": 5, "observatory-01": 6 };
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

  const openMissions = availableMissions(profile.campaignFlags);
  const hasEndgame = profile.campaignFlags.includes("ch5_cleared");
  const npc = npcs.find((n) => n.id === activeNpc) || npcs[0];
  const place = places[region] || places[0];
  const isLocked = (i: number) => !!places[i].flag && !profile.campaignFlags.includes(places[i].flag!);
  const biome = ["forest", "forest", "forest", "coast", "base", "caldera", "observatory"][region];
  const fauna = [...new Set(normalEncounters.filter((e) => (e.biomes as string[]).includes(biome)).map((e) => e.species))];
  const tech = technique(inspected),
    prof = getCombatProfile(inspected);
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
          <span><Icon name="book" size={18} /> {profile.research}<small> pesquisa</small></span>
        </div>
      </header>
      <div className="prepBody" ref={body}>
        {hubTab === "expedition" && (
          <div className="prepSpread">
            <div className="regionList" aria-label="Regiões">
              {places.map((p, i) => (
                <button key={p.file} type="button" disabled={isLocked(i)} className={"regionCard " + (region === i ? "selected" : "")} aria-pressed={region === i} onClick={() => setRegion(i)}>
                  <img src={`/regions/${p.file}.jpg`} alt="" loading="lazy" />
                  <span>
                    <strong>{p.name}</strong>
                    {isLocked(i) ? <small><Icon name="lock" size={12} /> {chapterOf(p.flag)}</small> : <small className="risk" aria-label={`Risco ${p.diff} de 5`}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.diff ? "on" : ""} />)}</small>}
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
                    <button key={m} type="button" title={hint} className={mode === m ? "selected" : ""} aria-pressed={mode === m} onClick={() => setMode(m)}>{label}</button>
                  ))}
                </div>
                {mode === "expedition" ? (
                  <div className="pillRow">
                    <button type="button" className={contract === "research" ? "selected" : ""} aria-pressed={contract === "research"} onClick={() => setContract("research")}>Pesquisa · Ruína</button>
                    <button type="button" className={contract === "defense" ? "selected" : ""} aria-pressed={contract === "defense"} onClick={() => setContract("defense")}>Combate · 5 alvos</button>
                  </div>
                ) : <p className="fine">{modes.find(([m]) => m === mode)?.[2]}</p>}
              </div>
              <div className="briefRow">
                <div className="label">Missão de Campanha ({profile.completedMissions.length}/5)</div>
                <div className="pillRow">
                  <button type="button" className={!selectedMissionId ? "selected" : ""} aria-pressed={!selectedMissionId} onClick={() => setSelectedMissionId(undefined)}>Contrato livre</button>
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
                        const i = missionPlace[m.regionId];
                        if (i !== undefined) setRegion(i);
                      }}
                    >
                      {m.title}{profile.completedMissions.includes(m.id) ? " ✓" : ""}
                    </button>
                  ))}
                </div>
                {selectedMissionId && <p className="fine">{openMissions.find((m) => m.id === selectedMissionId)?.summary}</p>}
              </div>
              {fauna.length > 0 && (
                <div className="briefRow fauna">
                  <div className="label">Avistamentos</div>
                  <div>{fauna.map((id) => <span key={id} title={names[id]}><Portrait id={id} size={30} /></span>)}</div>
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
              <div className="inspectCard">
                <Portrait id={inspected} animated size={64} />
                <div>
                  <strong>{names[inspected]}</strong>
                  <div className="tags">{species(inspected)?.types.map((t) => <span key={t} style={{ "--tone": elements[t] || "#b9ae98" } as React.CSSProperties}>{typeNames[t] || t}</span>)}</div>
                  <span>{archetypes[prof.archetype]} · {tech.name}, poder {tech.power}</span>
                  <small>{prof.passiveTitle}: {prof.passiveEffect}</small>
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
              Pesquisa: <strong>{profile.research}</strong>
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
            <div className="row itemRow">
              <div>
                <strong>Clínica de atendimento</strong>
                <div className="rowText">Toda saída já começa com a equipe em plena vida.</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setServiceMsg("Equipe descansou na Clínica de Campo (HP máximo restaurado para a próxima saída).")
                }
              >
                Descansar na Clínica (Grátis)
              </button>
            </div>
            <div className="label">Posto de Suprimentos</div>
            <div className="stack">
              {shopCatalog.map((item) => {
                const owned = profile.inventory[item.id] || 0;
                const canBuy =
                  profile.credits >= item.cost && owned < item.maxStack;
                return (
                  <div className="row itemRow" key={item.id}>
                    <div>
                      <strong>
                        {item.name} ({owned}/{item.maxStack})
                      </strong>
                      <div className="rowText">
                        {item.description}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => {
                        const next = purchaseItem(
                          profile,
                          item.id,
                          item.cost,
                          item.maxStack,
                        );
                        updateProfile(next);
                        setServiceMsg(`Adquirido: ${item.name}`);
                      }}
                    >
                      {item.cost} créd.
                    </button>
                  </div>
                );
              })}
            </div>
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
                .filter((item) => (profile.inventory[item.id] || 0) > 0)
                .map((item) => {
                  const qty = profile.inventory[item.id] || 0;
                  const refund = Math.floor(item.cost * 0.5);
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
                      <button
                        type="button"
                        onClick={() =>
                          updateProfile(sellItem(profile, item.id, refund))
                        }
                      >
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
              const unlocked = isRegionUnlocked(
                regions.find((r) => r.id === c.regionId) || regions[0],
                profile.campaignFlags,
              );
              return (
                <div className="row itemRow" key={c.id}>
                  <div>
                    <strong>{c.title}</strong>
                    <div className="rowText">
                      {c.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      setMode(c.mode);
                      setRegion(c.regionId === "caldera-01" ? 5 : 6);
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
