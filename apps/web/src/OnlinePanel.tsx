import React, { useEffect, useState } from "react";
import { evolution, names } from "../../../packages/game-content/src/index";
import { ventures } from "../../../packages/game-content/src/ventures";
import { item } from "../../../packages/game-content/src/items";
import { availableMissions } from "../../../packages/game-content/src/campaign";
import { defaultSetup, missionProblem, modeProblem, playableWorlds, ventureProblem, worldOfRegion, type SessionSetup } from "../../../packages/game-content/src/worlds";
import { researchBalance, startForm, trainCost, type Progress } from "../../../packages/contracts/src/index";
import type { useOnline } from "./online";
import { lockOf, places } from "./ui-text";
import { AchievementsPanel } from "./components/AchievementsPanel";
import { Bag, Shop } from "./components/Market";
import { Portrait } from "./components/Portrait";
import { ActionButton, GearPicker, MovePicker, ResearchDesk, SupplyPicker, ClinicDesk } from "./components/Preparation";

const modeNames: Record<string, string> = { expedition: "Expedição", survivors: "Defesa de 3 minutos", bossrush: "Três guardiões" };

function SetupForm({ setup, flags, onChange }: { setup: SessionSetup; flags: string[]; onChange: (s: SessionSetup) => void }) {
  const change = (to: Partial<SessionSetup>) => {
    const next = { ...setup, ...to },
      { seed, biome } = playableWorlds.find((w) => w.file === next.world)!;
    if (modeProblem(biome, next.mode, next.contract)) Object.assign(next, { mode: "expedition", contract: "research" });
    if (next.missionId && missionProblem(next.missionId, { seed, contract: next.contract, mode: next.mode }, flags)) delete next.missionId;
    if (next.eventId && (next.missionId || ventureProblem(next.eventId, next.world, flags, true) || next.mode !== "expedition")) delete next.eventId;
    onChange(next);
  };
  const here = playableWorlds.find((w) => w.file === setup.world)!.biome;
  return (
    <div className="coopGrid">
      <label>
        Missão de campanha
        <select value={setup.missionId || ""} onChange={(e) => {
          const m = availableMissions(flags).find((x) => x.id === e.target.value);
          if (m) onChange({ world: playableWorlds[worldOfRegion(m.regionId)].file, mode: "expedition", contract: m.contract, missionId: m.id });
          else change({ missionId: undefined });
        }}>
          <option value="">Contrato livre</option>
          {availableMissions(flags).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
      </label>
      <label>
        Evento especial
        <select value={setup.eventId || ""} onChange={(e) => {
          const v = ventures.find((x) => x.id === e.target.value);
          if (v) onChange({ world: v.world, mode: "expedition", contract: "research", eventId: v.id });
          else change({ eventId: undefined });
        }}>
          <option value="">Nenhum</option>
          {ventures.filter((v) => v.kind === "event" && v.coop).map((v) => {
            const why = ventureProblem(v.id, v.world, flags, true);
            return <option key={v.id} value={v.id} disabled={!!why}>{why ? `Bloqueado · ${why}` : `${v.title} · gasta ${v.cost!.quantity} ${item(v.cost!.item)!.name}`}</option>;
          })}
        </select>
      </label>
      <label>
        Região
        <select value={setup.world} onChange={(e) => change({ world: e.target.value })}>
          {places.map((p) => {
            const locked = lockOf(p, flags);
            return <option key={p.file} value={p.file} disabled={!!locked}>{p.name}{locked ? ` · ${locked}` : ""}</option>;
          })}
        </select>
      </label>
      <label>
        Modo
        <select value={setup.mode} onChange={(e) => change({ mode: e.target.value as SessionSetup["mode"], ...(e.target.value === "expedition" ? {} : { contract: "defense" }) })}>
          {Object.entries(modeNames).map(([id, label]) => <option key={id} value={id} disabled={!!modeProblem(here, id)}>{label}</option>)}
        </select>
      </label>
      <label>
        Contrato
        <select value={setup.contract} disabled={setup.mode !== "expedition"} onChange={(e) => change({ contract: e.target.value as SessionSetup["contract"] })}>
          <option value="research">Pesquisa · Ruína</option>
          <option value="defense" disabled={!!modeProblem(here, "expedition", "defense")}>Combate · 5 alvos</option>
        </select>
      </label>
    </div>
  );
}

const describe = (s: SessionSetup, p: Progress) => {
  const mission = availableMissions([...p.campaignFlags, "ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared"]).find((m) => m.id === s.missionId);
  return `${places.find((x) => x.file === s.world)?.name} · ${modeNames[s.mode]}${s.mode === "expedition" ? ` · ${s.contract === "research" ? "Pesquisa" : "Combate"}` : ""}${mission ? ` · ${mission.title}` : ""}${s.eventId ? ` · ${ventures.find((v) => v.id === s.eventId)?.title}` : ""}`;
};

export function OnlinePanel({
  online: o,
  back,
}: {
  online: ReturnType<typeof useOnline>;
  back: () => void;
}) {
  const [name, setName] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [species, setSpecies] = useState(906),
    [pub, setPub] = useState(false),
    [daily, setDaily] = useState(false),
    [setup, setSetup] = useState<SessionSetup>(defaultSetup),
    [ranking, setRanking] = useState("");
  useEffect(() => {
    void o.restore();
  }, []);
  const p = o.account?.progress,
    act = (a: Parameters<typeof o.act>[0]) => void o.act(a);
  const mine = o.room?.members.find((m) => m.user === o.account?.id),
    chosen = mine?.species || species;
  const waiting = !o.room ? "" : o.room.members.length < 2 ? "Aguardando mais um jogador" : o.room.members.some((m) => !m.ready || !m.connected) ? "Aguardando todos confirmarem prontidão" : o.room.host === o.account?.id ? "Todos prontos" : "Todos prontos. O anfitrião inicia";
  return (
    <section className={"panel paper " + (o.account ? "widePanel" : "")}>
      <div className="eyebrow">Rede de pesquisa</div>
      <h2>Cooperação</h2>
      {!o.account || !p ? (
        <>
          <p>De 2 a 4 jogadores na mesma expedição. O progresso da conta online é separado do save deste navegador.</p>
          <label>
            Nome{" "}
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" />
          </label>
          <label>
            Senha{" "}
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </label>
          <div className="stack">
            <button onClick={() => void o.auth(name, password, false)}>Entrar</button>
            <button onClick={() => void o.auth(name, password, true)}>Criar conta</button>
          </div>
        </>
      ) : (
        <>
          <p>
            <b>{o.account.name}</b> · {o.status} · {p.credits} créditos · {researchBalance(p)} de pesquisa · Campanha {p.completedMissions.length}/5
          </p>
          {o.room ? (
            <>
              <h3>Sala {o.room.code}</h3>
              {o.room.daily ? <p>Desafio diário de {o.room.daily}: mesma sessão para todos.</p>
                : o.room.host === o.account.id ? <SetupForm setup={o.room.setup} flags={p.campaignFlags} onChange={(s) => void o.changeSetup(s)} />
                : <p>O anfitrião escolheu: <b>{describe(o.room.setup, p)}</b></p>}
              {o.room.setup.missionId && mine && !mine.eligible && <p className="fine">Este capítulo está bloqueado para você. Dá para ajudar e receber a recompensa comum, sem avançar a campanha.</p>}
              {o.room.setup.eventId && <p className="fine">Todos precisam ter aberto este encontro. O anfitrião paga o material. Uma esfera por vez: só leva a criatura quem a contiver, e os outros recebem a recompensa do evento.</p>}
              {o.room.members.map((m) => (
                <div key={m.user} className="crewRow">
                  <Portrait id={m.species} size={36} />
                  <span><b>{names[m.species]}</b>{m.user === o.account!.id ? " · você" : ""}{m.user === o.room!.host ? " · anfitrião" : ""}
                    <small>{m.ready ? "Pronto" : "Preparando"} · {m.connected ? "Online" : "Ausente"}{o.room!.setup.missionId ? ` · missão ${m.eligible ? "conta" : "não conta"}` : ""}{m.blocked ? ` · não pode entrar: ${m.blocked}` : ""}</small></span>
                </div>
              ))}
              <p className="fine" role="status">{waiting}</p>
              <div className="pillRow">
                <button className="primary" disabled={o.room.host !== o.account.id || !waiting.startsWith("Todos")} title={waiting} onClick={() => void o.roomAction("start")}>Iniciar sessão</button>
                {mine?.ready
                  ? <button onClick={() => void o.roomAction("ready", false)}>Cancelar prontidão</button>
                  : <button onClick={() => void o.roomAction("ready", true)}>Confirmar prontidão</button>}
                <button onClick={() => void o.roomAction("leave")}>Sair da sala</button>
              </div>
            </>
          ) : (
            <>
              <div className="coopGrid">
                <div>
                  <label>
                    Sua espécie{" "}
                    <select value={species} onChange={(e) => setSpecies(Number(e.target.value))}>
                      {p.collection.filter((id) => names[id]).map((id) => <option key={id} value={id}>{names[id]}</option>)}
                    </select>
                  </label>
                  <label>
                    <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} />{" "}
                    Desafio diário UTC
                  </label>
                  <label>
                    <input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} />{" "}
                    Sala pública
                  </label>
                </div>
                <div>
                  <label>
                    Código{" "}
                    <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
                  </label>
                  <div className="pillRow">
                    <button onClick={() => void o.join(code, species)}>Entrar por código</button>
                    <button onClick={() => void o.refresh()}>Listar salas públicas</button>
                    {o.rooms.map((r) => (
                      <button key={r.code} onClick={() => void o.join(r.code, species)}>{r.code} · {r.members.length}/4 · {describe(r.setup, p)}</button>
                    ))}
                  </div>
                </div>
              </div>
              {daily ? <p className="fine">O desafio diário usa a Floresta de Âmbar em contrato de pesquisa.</p> : <SetupForm setup={setup} flags={p.campaignFlags} onChange={setSetup} />}
              <button className="primary" onClick={() => void o.create(species, pub, daily, daily ? defaultSetup : setup)}>Criar sala</button>
            </>
          )}
          <SupplyPicker p={p} act={act} />
          <details>
            <summary>Técnica e equipamento de {names[chosen]}</summary>
            <MovePicker p={p} act={act} id={chosen} />
            <GearPicker p={p} act={act} id={chosen} />
            {evolution[chosen] && (
              <div className="trainRow">
                <span>Hoje sai como {names[startForm(p, chosen)]}.</span>
                {!p.trained.includes(chosen) && <ActionButton p={p} act={act} a={{ type: "train", species: chosen }}>Treinar · {trainCost(chosen)} créditos</ActionButton>}
                {p.trained.includes(chosen) && !p.mastered.includes(chosen) && evolution[evolution[chosen]] && <ActionButton p={p} act={act} a={{ type: "master", species: chosen }}>Usar Cristal de Linhagem</ActionButton>}
              </div>
            )}
          </details>
          <details>
            <summary>Clínica e suprimentos da conta</summary>
            <div className="stack"><ClinicDesk p={p} act={act} /><Shop p={p} act={act} /></div>
          </details>
          <details>
            <summary>Bolsa da conta</summary>
            <Bag p={p} act={act} />
          </details>
          <details>
            <summary>Conquistas da conta</summary>
            <AchievementsPanel p={p} act={act} />
          </details>
          <details>
            <summary>Pesquisa da conta</summary>
            <div className="stack"><ResearchDesk p={p} act={act} species={p.collection.filter((id) => names[id])} /></div>
          </details>
          <details>
            <summary>Ranking e conta</summary>
            <div className="pillRow">
              <button onClick={() => void o.optIn(true)}>Permitir nome no ranking</button>
              <button onClick={() => void o.optIn(false)}>Ocultar do ranking</button>
              <button
                onClick={() =>
                  void o
                    .ranking(daily)
                    .then((r) =>
                      setRanking(
                        r.entries
                          .map((v: { name: string; score: number }) => v.name + " · " + v.score)
                          .join(" | ") || "Sem resultados",
                      ),
                    )
                }
              >
                Consultar ranking
              </button>
              <button onClick={() => void o.logout()}>Sair da conta</button>
            </div>
            {ranking && <p>{ranking}</p>}
          </details>
        </>
      )}
      {o.error && <p role="alert">{o.error}</p>}
      <nav>
        <button onClick={back}>← Voltar</button>
      </nav>
    </section>
  );
}
