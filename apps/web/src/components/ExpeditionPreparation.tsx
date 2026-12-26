import React, { useState } from "react";
import type { Mode } from "../../../../packages/game-core/src/index";
import {
  evolution,
  names,
  playable,
  species,
  technique,
} from "../../../../packages/game-content/src/index";
import {
  regions,
  isRegionUnlocked,
} from "../../../../packages/game-content/src/world-graph";
import {
  availableMissions,
  endgameChallenges,
  npcs,
  shopCatalog,
} from "../../../../packages/game-content/src/campaign";
import {
  purchaseItem,
  sellItem,
  type Profile,
} from "../../../../packages/contracts/src/index";
import {
  achievementsCatalog,
  getCombatProfile,
} from "../../../../packages/game-content/src/progression-v6";
import { Portrait } from "./Portrait";

export function ExpeditionPreparation({
  profile,
  updateProfile,
  region,
  setRegion,
  mode,
  setMode,
  contract,
  setContract,
  selectedMissionId,
  setSelectedMissionId,
  inspected,
  setInspected,
  toggleMember,
  onStart,
  onNavigate,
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
  onNavigate: (
    s: "title" | "collection" | "settings" | "lab" | "online" | "help",
  ) => void;
}) {
  const [hubTab, setHubTab] = useState<
    "expedition" | "services" | "bag" | "endgame"
  >("expedition");
  const [serviceMsg, setServiceMsg] = useState("");
  const [activeNpc, setActiveNpc] = useState(npcs[0].id);

  const openMissions = availableMissions(profile.campaignFlags);
  const hasEndgame = profile.campaignFlags.includes("ch5_cleared");
  const npc = npcs.find((n) => n.id === activeNpc) || npcs[0];

  const regionOptions = [
    { idx: 0, label: "Floresta de Âmbar", biome: "forest", diff: 1, flag: undefined },
    { idx: 1, label: "Bosque · Trilha Norte", biome: "forest", diff: 2, flag: undefined },
    { idx: 2, label: "Bosque · Trilha Sul", biome: "forest", diff: 2, flag: undefined },
    { idx: 3, label: "Porto das Marés", biome: "coast", diff: 3, flag: undefined },
    { idx: 4, label: "Base Âmbar (Segura)", biome: "base", diff: 1, flag: undefined },
    { idx: 5, label: "Vila da Caldeira", biome: "caldera", diff: 4, flag: "ch3_cleared" },
    { idx: 6, label: "Observatório Esquecido", biome: "observatory", diff: 5, flag: "ch4_cleared" },
  ];

  const selectedRegionMeta = regionOptions[region] || regionOptions[0];
  const regionLocked =
    !!selectedRegionMeta.flag &&
    !profile.campaignFlags.includes(selectedRegionMeta.flag);

  return (
    <section className="panel hub prepShell">
      <div className="prepBody">
        <div className="prepHeader">
          <div>
            <div className="eyebrow">BASE ÂMBAR · CENTRO DE PESQUISA</div>
            <h2>Preparar expedição</h2>
          </div>
          <div className="prepTabs" role="tablist">
            <button
              role="tab"
              aria-selected={hubTab === "expedition"}
              className={hubTab === "expedition" ? "selected" : ""}
              onClick={() => setHubTab("expedition")}
            >
              Expedição
            </button>
            <button
              role="tab"
              aria-selected={hubTab === "services"}
              className={hubTab === "services" ? "selected" : ""}
              onClick={() => setHubTab("services")}
            >
              Base & Serviços
            </button>
            <button
              role="tab"
              aria-selected={hubTab === "bag"}
              className={hubTab === "bag" ? "selected" : ""}
              onClick={() => setHubTab("bag")}
            >
              Bolsa & Conquistas
            </button>
            <button
              role="tab"
              aria-selected={hubTab === "endgame"}
              className={hubTab === "endgame" ? "selected" : ""}
              onClick={() => setHubTab("endgame")}
            >
              Desafios
            </button>
          </div>
        </div>

        {hubTab === "expedition" && (
          <>
            <div className="prepGrid">
              <div>
                <div className="label">Região</div>
                <div className="cardGrid">
                  {regionOptions.slice(0, 4).map((opt) => (
                    <button
                      key={opt.idx}
                      type="button"
                      className={
                        "choiceCard " + (region === opt.idx ? "selected" : "")
                      }
                      onClick={() => setRegion(opt.idx)}
                    >
                      <strong>{opt.label}</strong>
                      <small>
                        {opt.biome} · Nível {opt.diff}
                      </small>
                    </button>
                  ))}
                  {regionOptions.slice(4).map((opt) => {
                    const locked =
                      !!opt.flag && !profile.campaignFlags.includes(opt.flag);
                    return (
                      <button
                        key={opt.idx}
                        type="button"
                        disabled={locked}
                        className={
                          "choiceCard " + (region === opt.idx ? "selected" : "")
                        }
                        onClick={() => setRegion(opt.idx)}
                      >
                        <strong>{opt.label}</strong>
                        <small>
                          {locked ? `Requer ${opt.flag}` : `${opt.biome} · Nível ${opt.diff}`}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="label">Modo & Contrato</div>
                <div className="pillRow">
                  {(
                    [
                      ["expedition", "Expedição"],
                      ["training", "Treino"],
                      ["survivors", "Defesa 3m"],
                      ["endless", "Sem fim"],
                      ["bossrush", "Guardiões"],
                    ] as [Mode, string][]
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      className={mode === m ? "selected" : ""}
                      onClick={() => setMode(m)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {mode === "expedition" && (
                  <div className="pillRow" style={{ marginTop: 8 }}>
                    <button
                      type="button"
                      className={contract === "research" ? "selected" : ""}
                      onClick={() => setContract("research")}
                    >
                      Pesquisa · Ruína
                    </button>
                    <button
                      type="button"
                      className={contract === "defense" ? "selected" : ""}
                      onClick={() => setContract("defense")}
                    >
                      Combate · 5 alvos
                    </button>
                  </div>
                )}

                <div className="label" style={{ marginTop: 10 }}>
                  Missão de Campanha ({profile.completedMissions.length}/5)
                </div>
                <div className="pillRow">
                  <button
                    type="button"
                    className={!selectedMissionId ? "selected" : ""}
                    onClick={() => setSelectedMissionId(undefined)}
                  >
                    Contrato livre
                  </button>
                  {openMissions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={selectedMissionId === m.id ? "selected" : ""}
                      onClick={() => {
                        setSelectedMissionId(m.id);
                        setMode("expedition");
                        setContract(m.contract);
                        const regIdx = regions.findIndex(
                          (r) => r.id === m.regionId,
                        );
                        if (regIdx >= 0) {
                          const mapIdx = regionOptions.findIndex((o) =>
                            m.regionId === "forest-01"
                              ? o.idx === 0
                              : m.regionId === "forest-north"
                                ? o.idx === 1
                                : m.regionId === "coast-01"
                                  ? o.idx === 3
                                  : m.regionId === "caldera-01"
                                    ? o.idx === 5
                                    : m.regionId === "observatory-01"
                                      ? o.idx === 6
                                      : false,
                          );
                          if (mapIdx >= 0) setRegion(regionOptions[mapIdx].idx);
                        }
                      }}
                    >
                      {m.title}
                      {profile.completedMissions.includes(m.id) ? " ✓" : ""}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="label">Equipe · {profile.team.length}/3</div>
            <div className="members">
              {profile.collection
                .filter((id) => playable.includes(id))
                .map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={profile.team.includes(id) ? "selected" : ""}
                    onFocus={() => setInspected(id)}
                    onMouseEnter={() => setInspected(id)}
                    onClick={() => {
                      setInspected(id);
                      toggleMember(id);
                    }}
                  >
                    <Portrait id={id} size={38} />
                    <strong>{names[id]}</strong>
                    <small>
                      {profile.team.includes(id) ? "Na equipe" : "Adicionar"}
                    </small>
                  </button>
                ))}
            </div>

            <div className="speciesInfo compactInfo">
              <Portrait id={inspected} animated size={42} />
              <div>
                <strong>
                  #{String(inspected).padStart(3, "0")} · {names[inspected]}
                </strong>
                <span>
                  {species(inspected)?.types.join(" / ")} ·{" "}
                  {technique(inspected).name} ·{" "}
                  {getCombatProfile(inspected).archetype}
                </span>
                <small>
                  Ataque {species(inspected)?.stats.attack} · Vel{" "}
                  {species(inspected)?.stats.speed} ·{" "}
                  {getCombatProfile(inspected).passiveTitle}
                  {evolution[inspected]
                    ? " · Evolui para " + names[evolution[inspected]]
                    : ""}
                </small>
              </div>
            </div>
          </>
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
            <div className="speciesInfo">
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
            <div className="row">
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
                  <div className="row" key={item.id}>
                    <div>
                      <strong>
                        {item.name} ({owned}/{item.maxStack})
                      </strong>
                      <div style={{ fontSize: "0.78em", color: "#c9d0b1" }}>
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
                    <div className="row" key={item.id}>
                      <div>
                        <strong>
                          {item.name} ×{qty}
                        </strong>
                        <div style={{ fontSize: "0.78em", color: "#c9d0b1" }}>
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
                <div className="row" key={ach.id}>
                  <div>
                    <strong>
                      {ach.title} {unlocked ? "✓" : ""}
                    </strong>
                    <div style={{ fontSize: "0.78em", color: "#c9d0b1" }}>
                      {ach.description}
                    </div>
                  </div>
                  <small style={{ color: unlocked ? "#9bd49a" : "#b9c6a5" }}>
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
                <div className="row" key={c.id}>
                  <div>
                    <strong>{c.title}</strong>
                    <div style={{ fontSize: "0.78em", color: "#c9d0b1" }}>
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
                    {unlocked ? "Selecionar" : `Requer ${c.requiresFlag}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <footer className="prepFooter">
        <button
          className="primary"
          disabled={regionLocked}
          onClick={onStart}
        >
          Entrar na floresta <b>→</b>
        </button>
        <nav className="prepNav">
          <button onClick={() => onNavigate("title")}>Voltar</button>
          <button onClick={() => onNavigate("help")}>Manual</button>
          <button onClick={() => onNavigate("collection")}>Coleção</button>
          <button onClick={() => onNavigate("settings")}>Configurações</button>
          <button onClick={() => onNavigate("lab")}>Laboratório</button>
          <button onClick={() => onNavigate("online")}>Cooperação</button>
        </nav>
      </footer>
    </section>
  );
}
