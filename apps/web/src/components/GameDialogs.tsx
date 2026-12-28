import React, { useEffect, useRef } from "react";
import { upgradeLabels, type Run, type Upgrade } from "../../../../packages/game-core/src/index";
import { evolution, moves, names, playable } from "../../../../packages/game-content/src/index";
import { campaignMissions, endgameChallenges, supply } from "../../../../packages/game-content/src/campaign";
import { applyAction, type Action, type Gains, type Profile } from "../../../../packages/contracts/src/index";
import { MovePicker, refusal, ResearchDesk, SupplyShop } from "./Preparation";
import { FieldMap } from "../FieldMap";
import { clockText, placeOf } from "../ui-text";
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

export function UpgradeDialog({ run: r, onChoose, onReroll }: { run: Run; onChoose: (i: number) => void; onReroll: () => void }) {
  const evolves = r.level === 2 ? r.actors.filter((a) => a.team === "party" && a.hp > 0 && evolution[a.species]) : [];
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
          <strong>Neste nível a equipe evolui durante a expedição</strong>
          <div>
            {evolves.map((a) => (
              <span key={a.id}>
                <Portrait id={a.species} size={30} /> <b>→</b> <Portrait id={evolution[a.species]} size={34} /> {names[evolution[a.species]]} <small>vida {a.maxHp} → {a.maxHp + 12}</small>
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
      {!remote && <p className="fine">Abandonar mantém um quarto da pesquisa. Capturas e itens da saída são perdidos, e o que saiu na mochila já foi gasto.</p>}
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
  training: ["Pátio de treino", "Escolha a técnica que cada linha leva a campo."],
};
/** Entrar no prédio abre o mesmo serviço da tela de preparação, com as mesmas regras. */
export function ServiceDialog({ kind, profile, updateProfile, onClose }: { kind: string; profile: Profile; updateProfile: (p: Profile) => void; onClose: () => void }) {
  const [title, text] = servicesOf[kind] || servicesOf.lab;
  const act = (a: Action) => {
    if (!refusal(profile, a)) updateProfile(applyAction(profile, a));
  };
  const roster = profile.collection.filter((id) => playable.includes(id));
  return (
    <Dialog label={title} wide>
      <div className="eyebrow">Base Âmbar</div>
      <h2>{title}</h2>
      <p>{text} O que mudar aqui vale a partir da próxima saída.</p>
      <div className="stack serviceBody">
        {kind === "lab" && <ResearchDesk p={profile} act={act} species={roster} />}
        {(kind === "clinic" || kind === "supply") && <><p>Créditos disponíveis: <strong>{profile.credits}</strong></p><SupplyShop p={profile} act={act} only={kind} /></>}
        {kind === "training" && roster.map((id) => <div key={id}><h3>{names[id]}</h3><MovePicker p={profile} act={act} id={id} /></div>)}
      </div>
      <button className="primary" onClick={onClose}>Voltar à praça</button>
    </Dialog>
  );
}

const itemName = (id: string) => supply(id)?.name || id;
export function ResultScreen({ run: r, known, gains, onBack }: { run: Run; known: number[]; gains?: Gains; onBack: () => void }) {
  const res = r.result!,
    won = res.outcome === "success";
  const credits = gains?.credits ?? res.credits,
    research = gains?.research ?? res.research,
    mission = campaignMissions.find((m) => m.id === gains?.mission),
    challenge = endgameChallenges.find((c) => c.id === gains?.challenge),
    missed = r.coop && won && res.missionId && !gains?.mission ? "capítulo já concluído ou ainda bloqueado para você" : "";
  const loot = won ? Object.entries(r.lootSatchel || {}) : [];
  const lost = !won && (r.pending.length > 0 || Object.keys(r.lootSatchel || {}).length > 0);
  return (
    <section className="panel paper resultPanel">
      <div className="eyebrow">Relatório de campo · {placeOf(r.world).name}</div>
      <h2>{won ? "Extração concluída" : res.outcome === "defeat" ? "Equipe derrotada" : "Expedição encerrada"}</h2>
      <div className="statRow">
        <div><Icon name="clock" /><b>{clockText(res.ticks)}</b><span>Tempo</span></div>
        <div><Icon name="attack" /><b>{res.defeated}</b><span>Derrotados</span></div>
        <div><Icon name="power" /><b>{res.damage}</b><span>Dano</span></div>
      </div>
      <div className="gains">
        <span className={credits ? "" : "none"}><Icon name="coin" /> +{credits} créditos</span>
        <span className={research ? "" : "none"}><Icon name="book" /> +{research} pesquisa</span>
      </div>
      {mission && <p className="serviceNotice">Missão cumprida: {mission.title}</p>}
      {challenge && <p className="serviceNotice">Desafio vencido: {challenge.title} · bônus de {challenge.bonusCredits} créditos incluído</p>}
      {missed && <p className="fine">Você ajudou na missão do grupo, mas ela não conta no seu progresso: {missed}.</p>}
      {!!gains?.levels.length && <p>Experiência: {gains.levels.map((l) => `${names[l.species]} +${l.xp}${l.to > l.from ? `, subiu ao nível ${l.to}` : ""}`).join(" · ")}</p>}
      {gains?.learned.map((l) => <p key={l.move} className="serviceNotice">{names[l.species]} aprendeu {moves[l.move].name}. Equipe na Coleção.</p>)}
      <h3>Registrados na coleção</h3>
      {res.captured.length ? (
        <div className="capturedRow">
          {res.captured.map((id, i) => (
            <figure key={i}><Portrait id={id} size={48} /><figcaption>{names[id]}{known.includes(id) ? "" : " · novo"}</figcaption></figure>
          ))}
        </div>
      ) : <p>Nenhuma criatura registrada nesta saída.</p>}
      {loot.length > 0 && <p>Para a bolsa: {loot.map(([id, n]) => `${itemName(id)} ×${n}`).join(", ")}</p>}
      {lost && <p className="fine">Capturas e itens só são confirmados quando a equipe extrai pelo círculo.</p>}
      <button className="primary" onClick={onBack} autoFocus>Voltar à base →</button>
    </section>
  );
}
