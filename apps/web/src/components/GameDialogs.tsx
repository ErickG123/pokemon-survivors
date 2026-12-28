import React, { useEffect, useRef } from "react";
import { FIELD_EVOLUTION, formsOf, takeHome, upgradeLabels, type Run, type Upgrade } from "../../../../packages/game-core/src/index";
import { moves, names } from "../../../../packages/game-content/src/index";
import { achievement } from "../../../../packages/game-content/src/achievements";
import { campaignMissions, endgameChallenges } from "../../../../packages/game-content/src/campaign";
import { item } from "../../../../packages/game-content/src/items";
import { venture } from "../../../../packages/game-content/src/ventures";
import { applyAction, type Action, type Gains, type Profile } from "../../../../packages/contracts/src/index";
import { ItemIcon } from "./ItemIcon";
import { Shop } from "./Market";
import { ClinicDesk, MovePicker, refusal, ResearchDesk } from "./Preparation";
import { FieldMap } from "../FieldMap";
import { clockText, lockOf, placeOf, places, rewardText } from "../ui-text";
import { Icon, type IconName } from "./Icon";
import { Portrait } from "./Portrait";

/** Diálogo que recebe e prende o foco; o mundo atrás não recebe teclas. */
export function Dialog({ children, wide = false, label }: { children: React.ReactNode; wide?: boolean; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => before?.isConnected ? before.focus() : undefined;
  }, []);
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const all = [...ref.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input,select")];
    if (!all.length) return;
    const i = all.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
  };
  return (
    <div className="modal">
      <div ref={ref} className={"dialog paper " + (wide ? "wide" : "")} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} onKeyDown={trap}>
        {children}
      </div>
    </div>
  );
}

const upgradeInfo: Record<Upgrade, { icon: IconName; title: string; text: string }> = {
  power: { icon: "power", title: "Potência", text: "Golpes e técnicas mais fortes" },
  heal: { icon: "heal", title: "Recuperação", text: "Vida para toda a equipe" },
  range: { icon: "range", title: "Alcance", text: "Acerta de mais longe" },
  speed: { icon: "speed", title: "Passo leve", text: "Toda a equipe se move melhor" },
};

export function UpgradeDialog({ run: r, asks, onChoose, onReroll }: { run: Run; /** O jogador decide a hora de evoluir. */ asks: boolean; onChoose: (i: number) => void; onReroll: () => void }) {
  const evolves = FIELD_EVOLUTION.includes(r.level + 1) ? r.actors.filter((a) => a.team === "party" && formsOf(a.species).length > 0) : [];
  return (
    <Dialog label="Escolha uma melhoria" wide>
      <div className="eyebrow">Nível {r.level + 1} desta saída</div>
      <h2>Escolha uma melhoria</h2>
      <div className="stack upgradeCards">
        {r.offers?.map((s, i) => (
          <button key={s} className={"upgradeCard " + s} onClick={() => onChoose(i)}>
            <Icon name={upgradeInfo[s].icon} size={40} />
            <strong>{upgradeInfo[s].title}</strong>
            <span>{upgradeLabels[s]}</span>
            <small>{upgradeInfo[s].text}{r.upgrades?.[s] ? ` · já tem ${r.upgrades[s]}` : ""}</small>
            <kbd>{i + 1}</kbd>
          </button>
        ))}
      </div>
      {evolves.length > 0 && (
        <div className="evolveNote">
          <strong>{asks || evolves.some((a) => formsOf(a.species).length > 1) ? "Neste nível a equipe pode evoluir: escolha na tela da luta" : "Neste nível a equipe evolui durante a expedição"}</strong>
          <div>
            {evolves.map((a) => (
              <span key={a.id}>
                <Portrait id={a.species} size={30} /> <b>→</b> {formsOf(a.species).map((to) => <React.Fragment key={to}><Portrait id={to} size={34} /> {names[to]} </React.Fragment>)}<small>vida {a.maxHp} → {a.maxHp + 12}</small>
              </span>
            ))}
          </div>
        </div>
      )}
      <button className="quiet" disabled={!r.rerolls} onClick={onReroll}>Sortear novamente · {r.rerolls || 0}</button>
    </Dialog>
  );
}

export function PauseDialog({ remote, onResume, onLeave }: { remote: boolean; onResume: () => void; onLeave: () => void }) {
  return (
    <Dialog label="Pausa">
      <div className="eyebrow">{remote ? "A sessão continua no servidor" : "Expedição parada"}</div>
      <h2>Pausa</h2>
      <div className="stack">
        <button className="primary" onClick={onResume}>Retomar</button>
        <button onClick={onLeave}>{remote ? "Desconectar da sessão" : "Abandonar e ver resultado"}</button>
      </div>
      {!remote && <p className="fine">Abandonar mantém um quarto da pesquisa. Capturas, coletas e o que saiu na mochila são perdidos. Avistamentos continuam na Pokédex.</p>}
    </Dialog>
  );
}

export function MapDialog({ run: r, onClose }: { run: Run; onClose: () => void }) {
  const place = placeOf(r.world);
  return (
    <Dialog label="Mapa de campo" wide>
      <div className="mapSheet">
        <FieldMap run={r} large />
        <div>
          <div className="eyebrow">{place.name}</div>
          <h2>Mapa de campo</h2>
          <ul className="legend">
            <li><i className="k lead" /> Líder da equipe</li>
            <li><i className="k ally" /> Companheiros</li>
            <li><i className="k goal" /> Objetivo</li>
            <li><i className="k exit" /> Círculo de extração</li>
            <li><i className="k wild" /> Selvagens (o maior é o guardião)</li>
            <li><i className="k mark" /> Marcos</li>
          </ul>
          <button onClick={onClose}>Fechar · Tab</button>
        </div>
      </div>
    </Dialog>
  );
}

const servicesOf: Record<string, [string, string]> = {
  lab: ["Laboratório de campo", "Dra. Helena recebe amostras e devolve relatórios."],
  clinic: ["Clínica de Campo", "Enfermeiro Caio prepara a equipe para o pior momento."],
  supply: ["Posto de Suprimentos", "Marta troca créditos por equipamento."],
  dock: ["Cais da Base", "A barca leva a qualquer região que você já abriu."],
  training: ["Pátio de treino", "Escolha a técnica que cada linha leva a campo."],
};
/** Entrar no prédio abre o mesmo serviço da tela de preparação, com as mesmas regras. */
export function ServiceDialog({ kind, profile, updateProfile, onClose, onSail, ready }: { kind: string; profile: Profile; updateProfile: (p: Profile) => void; onClose: () => void; onSail: (region: number) => void; /** O contrato desta visita já pode ser entregue. */ ready: boolean }) {
  const [title, text] = servicesOf[kind] || servicesOf.lab;
  const act = (a: Action) => {
    if (!refusal(profile, a)) updateProfile(applyAction(profile, a));
  };
  const roster = profile.collection.filter((id) => names[id]);
  return (
    <Dialog label={title} wide>
      <div className="eyebrow">Base Âmbar</div>
      <h2>{title}</h2>
      <p>{text} {kind === "dock" ? (ready ? "Zarpar encerra esta visita como extração." : "Zarpar encerra esta visita sem entregar o contrato, e o que você colheu na praça fica para trás.") : "O que mudar aqui vale a partir da próxima saída."}</p>
      <div className="stack serviceBody">
        {kind === "lab" && <ResearchDesk p={profile} act={act} species={roster} />}
        {(kind === "clinic" || kind === "supply") && <><p>Créditos disponíveis: <strong>{profile.credits}</strong></p>{kind === "clinic" ? <ClinicDesk p={profile} act={act} /> : <Shop p={profile} act={act} />}</>}
        {kind === "dock" && <div className="sailGrid">{places.map((p, i) => {
          const locked = lockOf(p, profile.campaignFlags);
          return p.file === "base-ambar" ? null : <button key={p.file} type="button" disabled={!!locked} title={locked} onClick={() => onSail(i)}><img src={`/regions/${p.file}.jpg`} alt="" loading="lazy" /><strong>{p.name}</strong><small>{locked || `Risco ${p.diff} de 5`}</small></button>;
        })}</div>}
        {kind === "training" && roster.map((id) => <div key={id}><h3>{names[id]}</h3><MovePicker p={profile} act={act} id={id} /></div>)}
      </div>
      <button className="primary" onClick={onClose}>{kind === "dock" || kind === "training" ? "Voltar à praça" : "Fechar"}</button>
    </Dialog>
  );
}

/** O que mais feriu a equipe e o que fazer a respeito. Tudo sai das contagens do núcleo. */
function DefeatNotes({ run: r }: { run: Run }) {
  const all = Object.entries(r.hurtBy || {}).sort((a, b) => b[1] - a[1]),
    sum = all.reduce((n, [, v]) => n + v, 0);
  if (!sum) return null;
  const label = (k: string) => (k[0] === "s" ? names[Number(k.slice(1))] || "Selvagem" : ({ trock: "Teto da gruta", tfire: "Fissuras e fogo", tburn: "Queimadura", tpoison: "Veneno" } as Record<string, string>)[k] || "Área marcada");
  const evades = Object.values(r.facts || {}).reduce((n, f) => n + (f.evades || 0), 0),
    left = Object.values(r.belts || {}).reduce((n, b) => n + Object.values(b).reduce((x, y) => x + y, 0), 0);
  const tip = left > 0 ? `Sobraram ${left} itens na barra: use as frutas antes de cair.` : evades < 3 ? "Quase nenhum golpe foi esquivado: saia da marca vermelha ou esquive no fim dela." : r.actors.filter((a) => a.team === "party").length < 3 && !r.coop ? "Leve três criaturas: quem cai pode ser trocado." : "Experimente um equipamento de defesa ou o ritmo tranquilo na preparação.";
  return (
    <div className="defeatNotes">
      <p><b>O que derrubou a equipe:</b> {all.slice(0, 3).map(([k, v]) => `${label(k)} ${Math.round((v / sum) * 100)}%`).join(" · ")}</p>
      <p>{tip}</p>
    </div>
  );
}

export function ResultScreen({ run: r, known, gains, onBack }: { run: Run; known: number[]; gains?: Gains; onBack: () => void }) {
  const res = r.result!,
    won = res.outcome === "success";
  // O foco vai para o título: quem ainda aperta a esquiva quando a luta acaba não pula o relatório sem querer.
  const title = useRef<HTMLHeadingElement>(null),
    shown = useRef(performance.now());
  useEffect(() => title.current?.focus(), []);
  const credits = gains?.credits ?? res.credits,
    research = gains?.research ?? res.research,
    mission = campaignMissions.find((m) => m.id === gains?.mission),
    challenge = endgameChallenges.find((c) => c.id === gains?.challenge),
    missed = r.coop && won && res.missionId && !gains?.mission ? "capítulo já concluído ou ainda bloqueado para você" : "";
  // No coop o servidor já manda só o que é deste jogador; no jogo local, coletas e sobras da mochila.
  const bag = r.coop ? r.lootSatchel || {} : takeHome(r),
    loot = won ? Object.entries(bag) : [];
  const lost = !won && (r.pending.length > 0 || Object.values(bag).some((n) => n > 0));
  const done = venture(gains?.cleared),
    debut = gains?.debut ? done : undefined,
    fresh = gains?.registered.filter((id) => !res.captured.includes(id)) || [];
  return (
    <section className="panel paper resultPanel" onKeyDown={(e) => { if (e.key === "Enter" && e.target === title.current && performance.now() - shown.current > 800) onBack(); }}>
      <div className="eyebrow">Relatório de campo · {placeOf(r.world).name}</div>
      <h2 ref={title} tabIndex={-1}>{won ? "Extração concluída" : res.outcome === "defeat" ? "Equipe derrotada" : "Expedição encerrada"}</h2>
      <div className="statRow">
        <div><Icon name="clock" /><b>{clockText(res.ticks)}</b><span>Tempo</span></div>
        <div><Icon name="attack" /><b>{res.defeated}</b><span>Derrotados</span></div>
        <div><Icon name="power" /><b>{res.damage}</b><span>Dano</span></div>
      </div>
      {!won && res.outcome === "defeat" && <DefeatNotes run={r} />}
      {res.assist && <p className="fine">Ritmo tranquilo: metade do dano recebido, avisos mais longos, 30% menos créditos e pesquisa.</p>}
      <div className="gains">
        <span className={credits ? "" : "none"}><Icon name="coin" /> +{credits} créditos</span>
        <span className={research ? "" : "none"}><Icon name="book" /> +{research} pesquisa</span>
      </div>
      {mission && <p className="serviceNotice">Missão cumprida: {mission.title}</p>}
      {challenge && <p className="serviceNotice">Desafio vencido: {challenge.title} · bônus de {challenge.bonusCredits} créditos incluído</p>}
      {missed && <p className="fine">Você ajudou na missão do grupo, mas ela não conta no seu progresso: {missed}.</p>}
      {!!gains?.levels.length && <p>Experiência: {gains.levels.map((l) => `${names[l.species]} +${l.xp}${l.to > l.from ? `, subiu ao nível ${l.to}` : ""}`).join(" · ")}</p>}
      {gains?.learned.map((l) => <p key={l.move} className="serviceNotice">{names[l.species]} aprendeu {moves[l.move].name}. Equipe na Coleção.</p>)}
      {done && <p className="serviceNotice">{done.kind === "event" ? "Evento resolvido" : "Incursão concluída"}: {done.title}{debut ? ` · ${rewardText(debut.first)}` : ""}</p>}
      {!!gains?.opened.length && <p className="serviceNotice">Novo lugar no atlas: {gains.opened.map((f) => places.find((p) => p.file === f)?.name).join(", ")}</p>}
      {!!gains?.achievements.length && <p className="serviceNotice">Conquista: {gains.achievements.map((a) => achievement(a)?.title).join(", ")}. Resgate na aba Conquistas.</p>}
      <h3>Registrados na coleção</h3>
      {res.captured.length ? (
        <div className="capturedRow">
          {res.captured.map((id, i) => (
            <figure key={i}><Portrait id={id} size={48} /><figcaption>{names[id]}{known.includes(id) ? "" : " · novo"}</figcaption></figure>
          ))}
        </div>
      ) : <p>Nenhuma criatura registrada nesta saída.</p>}
      {fresh.length > 0 && <p>Novas formas na Pokédex: {fresh.map((id) => names[id]).join(", ")}</p>}
      {!!gains?.sighted.length && <p>Avistadas pela primeira vez: {gains.sighted.map((id) => names[id]).join(", ")}</p>}
      {loot.length > 0 && <><h3>Para a bolsa</h3><div className="lootRow">{loot.map(([id, n]) => <span key={id}><ItemIcon id={id} size={34} />{item(id)?.name || id} ×{n}</span>)}</div></>}
      {lost && <p className="fine">Capturas e itens só são confirmados quando a equipe extrai pelo círculo.</p>}
      <button className="primary" onClick={onBack}>Voltar à base →</button>
    </section>
  );
}
