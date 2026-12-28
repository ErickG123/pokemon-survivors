import React, { useState } from "react";
import { beltOf, captureChance, captureCheck, growthOf, growthProblem, gusting, poiNear, roomAt, sealed, stageOf, techniqueOf, upgradeLabels, useProblem, ventureOf, type Actor, type Event, type Run } from "../../../../packages/game-core/src/index";
import { effects, type EffectId } from "../../../../packages/game-content/src/effects";
import { item } from "../../../../packages/game-content/src/items";
import { bearings, symbolOf } from "../../../../packages/game-content/src/ventures";
import { elements, names } from "../../../../packages/game-content/src/index";
import { passiveOf, passiveText } from "../../../../packages/game-content/src/passives";
import { getAttackProfile } from "../../../../packages/game-content/src/progression-v6";
import type { Profile } from "../../../../packages/contracts/src/index";
import { FieldMap } from "../FieldMap";
import { keyLabel, placeOf, typeNames } from "../ui-text";
import { onboarding } from "../onboarding";
import { Icon, typeIcon, type IconName } from "./Icon";
import { ItemIcon } from "./ItemIcon";
import { Portrait } from "./Portrait";

export type HudAction = "attack" | "skill" | "dodge" | "interact" | "capture" | "swap" | "item1" | "item2" | "item3" | "item4" | "evolve";
const rejections: Record<string, string> = {
  sem_esferas: "Sem esferas de captura",
  sem_alvo: "Nenhum selvagem ao alcance",
  especie_exclusiva: "Este guardião não pode ser capturado",
  hp_alto: "Enfraqueça mais o alvo: 70% de vida ou menos",
  longe: "Chegue mais perto: até 5,5 m",
  obstruido: "Há um obstáculo no caminho",
  chefe_forte: "Ainda forte demais: um quarto da vida ou menos",
};
const poiPrompts: Record<string, string> = {
  sample: "Coletar amostra", cache: "Abrir baú de campo", lab: "Falar com a Dra. Helena", clinic: "Falar com o Enfermeiro Caio", supply: "Falar com Marta", training: "Usar o pátio de treino",
  berry: "Colher frutas", herb: "Colher ervas", ore: "Extrair minério", fishing: "Lançar a linha", sign: "Ler a inscrição", lantern: "Acender a lanterna", crystal: "Fazer o cristal ressoar", lever: "Virar a maré", dial: "Girar o disco", valve: "Fechar a válvula", door: "Atravessar a porta", dock: "Usar o cais",
};
const useReasons: Record<string, string> = { vida_cheia: "A vida já está cheia", sem_efeito: "Nada para curar agora", recarga: "Item em recarga", sem_item: "Item indisponível" };

/** Avisos curtos. Captura só anuncia o desfecho quando a esfera termina de se mover. */
function notice(r: Run, me?: number): { text: string; tone: string; key: string } | undefined {
  const read = (e: Event): [string, string] | undefined => {
    if (e.kind === "throw") return r.attempts?.some((t) => t.id === e.cast) ? ["Contendo…", "calm"] : undefined;
    if (e.kind === "capture") return [`${names[e.amount || 0] || "Criatura"} contido · extraia para registrar`, "good"];
    if (e.kind === "escape") return ["O selvagem escapou e a esfera se perdeu", "bad"];
    if (e.kind === "sealed") return ["O guardião sela a relíquia: derrote-o primeiro", "bad"];
    if (e.kind === "sample") return [`Amostra registrada · +${e.amount} de pesquisa`, "good"];
    const named = `${item(e.type || "")?.name || "Item"}${(e.amount || 1) > 1 ? ` ×${e.amount}` : ""}`,
      mine = e.to === me || e.from === me;
    if (e.kind === "cache") return [`Baú: ${named}`, "good"];
    if (e.kind === "harvest") return [`Colhido: ${named}`, "good"];
    if (e.kind === "line" && mine) return ["Linha na água. Espere a boia afundar", "calm"];
    if (e.kind === "bite" && mine) return ["Fisgou! Puxe agora", "good"];
    if (e.kind === "line_lost" && mine) return ["A linha voltou vazia", "bad"];
    if (e.kind === "use" && mine) return [`${item(e.type || "")?.name}${e.amount ? `: +${e.amount} de vida` : ""}`, "good"];
    if (e.kind === "use_reject" && mine) return [useReasons[e.type || ""] || "Item indisponível", "bad"];
    if (e.kind === "status" && e.to === me) return [`${effects[e.type as EffectId].name}: ${effects[e.type as EffectId].text}`, effects[e.type as EffectId].good ? "good" : "bad"];
    if (e.kind === "sign") return ["Registro anotado", "good"];
    if (e.kind === "lit") return ["Luz acesa", "good"];
    if (e.kind === "mislit") return ["Ordem errada: as luzes se apagaram", "bad"];
    if (e.kind === "dormant") return ["Nada responde ainda", "bad"];
    if (e.kind === "tide") return ["A maré virou: outras passagens secaram", "good"];
    if (e.kind === "turn") return [`Disco para ${bearings[e.amount || 0]}`, "calm"];
    if (e.kind === "ferry_wait") return ["A barca espera: cumpra o contrato antes de embarcar", "bad"];
    if (e.kind === "hushed") return ["O eco morreu. Tente de novo", "bad"];
    if (e.kind === "gate") return ["Um portão se abriu", "good"];
    if (e.kind === "boss") return [`${stageOf(r)?.boss?.title || "O guardião"} despertou`, "bad"];
    if (e.kind === "rally") return ["A equipe se reergueu no último portão. Não há outra chance", "bad"];
    if (e.kind === "capture_reject") return [rejections[e.type || ""] || "Captura indisponível", "bad"];
    if (e.kind === "objective") return ["Relíquia registrada · volte ao círculo", "good"];
    if (e.kind === "evolve") return [`Evoluiu para ${names[e.amount || 0] || "nova forma"} nesta expedição`, "good"];
    if (e.kind === "revive") return ["Preparo clínico: a criatura se levantou", "good"];
    if (e.kind === "upgrade" && e.to === me) return [`${e.amount ? "Melhoria" : "Tempo esgotado"}: ${upgradeLabels[e.type as keyof typeof upgradeLabels]}`, "good"];
    if (e.kind === "pickup") return [`Coletado: ${named}`, "good"];
  };
  for (let i = r.events.length - 1; i >= 0; i--) {
    const e = r.events[i],
      limit = 170;
    if (r.tick - e.tick > limit) continue;
    const v = read(e);
    if (v) return { text: v[0], tone: v[1], key: e.kind + e.tick + v[0] };
  }
}

function Slot({ icon, name, hotkey, cd = 0, max = 1, count, tone, state, title, onUse }: {
  icon: IconName; name: string; hotkey: string; cd?: number; max?: number; count?: number; tone?: string;
  state?: "highlight" | "muted"; title: string; onUse: () => void;
}) {
  const cooling = cd > 0.05;
  return (
    <button
      type="button"
      className={`actionSlot ${cooling ? "cooling" : "ready"} ${state || ""}`}
      style={{ "--cd": Math.min(1, cd / max), "--tone": tone } as React.CSSProperties}
      title={title}
      aria-label={`${name} · ${hotkey}${count !== undefined ? ` · ${count} restantes` : ""}${cooling ? ` · recarga ${cd.toFixed(1)} s` : ""}`}
      onClick={(e) => {
        // Sem isto, Espaço (esquiva) reativaria o último botão clicado.
        e.currentTarget.blur();
        onUse();
      }}
    >
      <span className="slotFace">
        <Icon name={icon} size={26} />
        {cooling && max >= 1 && <b className="slotCd">{cd >= 1 ? Math.ceil(cd) : cd.toFixed(1)}</b>}
        {count !== undefined && <i className="slotCount">{count}</i>}
      </span>
      <kbd>{hotkey}</kbd>
      <strong>{name}</strong>
    </button>
  );
}

/** Efeitos ativos com nome e tempo restante; a cor só reforça. */
function Effects({ a, tick }: { a: Actor; tick: number }) {
  if (!a.effects?.length) return null;
  return (
    <ul className="effectRow" aria-label="Efeitos ativos">
      {a.effects.map((e) => {
        const d = effects[e.id];
        return <li key={e.id} className={d.good ? "good" : "bad"} title={d.text}><b>{d.good ? "▲" : "▼"}</b> {d.name}{e.stacks > 1 ? ` ×${e.stacks}` : ""} <i>{Math.max(0, Math.ceil((e.until - tick) / 60))} s</i></li>;
      })}
    </ul>
  );
}

export function HudRoot({
  run: r, party, active, profile, paused, blocked, remote, tutorialStep, mapOpen, setMapOpen, onPause, onDismissTutorial, onToggleAutoAttack, onTriggerAction, onChooseOffer, onEvolve,
}: {
  run: Run; party: Actor[]; active?: Actor; profile: Profile; paused: boolean; blocked: boolean; remote: boolean; tutorialStep: number; mapOpen: boolean;
  setMapOpen: (v: boolean) => void; onPause: (v: boolean) => void; onDismissTutorial: () => void; onToggleAutoAttack: () => void;
  onTriggerAction: (action: HudAction) => void;
  onChooseOffer: (offer: number, index: number) => void;
  onEvolve: (actor: number, to: number) => void;
}) {
  const [later, setLater] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const bind = profile.settings.bindings,
    place = placeOf(r.world);
  const gap = (p: { x: number; z: number }) => (active ? Math.hypot(active.x - p.x, active.z - p.z) : 99);
  const boss = r.actors.find((a) => a.team === "wild" && a.boss && a.hp > 0 && (a.hp < a.maxHp || gap(a) <= 14));
  const expedition = !r.mode || r.mode === "expedition";
  const research = r.contract === "research",
    ready = research ? r.progress >= 1 : r.defeated >= 5;
  const goal = ready || !research ? r.world.exit : r.world.objective,
    far = gap(goal);
  const atRelic = research && r.progress === 0 && gap(r.world.objective) < 3,
    atExit = expedition && ready && gap(r.world.exit) < 3 && r.phase === "active";
  const { target, reason } = active ? captureCheck(r, active) : { target: undefined, reason: "sem_alvo" },
    capturable = !!target && !reason,
    poi = active ? poiNear(r, active) : undefined,
    samples = r.world.pois?.filter((p) => p.kind === "sample") || [];
  const quest = ventureOf(r),
    stage = stageOf(r),
    belt = active ? beltOf(r, active) : [],
    line = active && r.lines?.[active.id],
    lanterns = quest?.stages.some((s) => s.kind === "sequence") ? r.venture!.order : [];
  const passive = passiveOf(active?.species || 906),
    offer = remote ? active?.offers?.[0] : undefined,
    tech = techniqueOf(active || { species: 906 }),
    basic = getAttackProfile(active?.species || 906);
  const xp = Math.min(100, Math.round((r.xp / (r.level * 30)) * 100));
  const message = notice(r, active?.id);
  const hp = active ? active.hp / active.maxHp : 0;
  const hpTone = (v: number) => (v <= 0.3 ? "low" : v <= 0.6 ? "mid" : "");
  const lesson = onboarding[tutorialStep],
    hint = lesson?.text(bind);
  // Quem pode evoluir agora: no coop, só a própria criatura.
  const growing = party.filter((a) => growthOf(a).length && (!remote || a === active)),
    growTicket = growing.reduce((n, a) => n + a.id * 100 + a.owed! + a.species * 7, 0),
    room = active && roomAt(r.world, active),
    gust = active && r.world.winds?.find((w) => Math.abs(active.x - w.x) <= w.w / 2 && Math.abs(active.z - w.z) <= w.d / 2);
  const others = party.filter((a) => a !== active);

  return (
    <div className="hudRoot" inert={blocked}>
      <section className="hud teamhud" aria-label="Status da equipe">
        {active && (
          <div className="leadCard">
            <Portrait id={active.species} size={52} />
            <div className="leadMeta">
              <div className="memberTitle">
                <strong>{names[active.species]}</strong>
                <span className="lv">Nv {r.level}</span>
              </div>
              <div className={"bar big " + hpTone(hp)} role="meter" aria-label="Vida" aria-valuenow={Math.ceil(active.hp)} aria-valuemin={0} aria-valuemax={active.maxHp}>
                <i style={{ width: hp * 100 + "%" }} />
                <b>{Math.ceil(active.hp)} / {active.maxHp}</b>
              </div>
              <div className="xpBar" title={`${r.xp} de ${r.level * 30} XP`}>
                <i style={{ width: xp + "%" }} />
              </div>
              <Effects a={active} tick={r.tick} />
              <small className="passiveTag" title={passiveText(passive)}>{passive.title}</small>
            </div>
          </div>
        )}
        {others.length > 0 && (
          <div className="allies">
            {others.map((a) => (
              <div key={a.id} className={"memberhud " + (a.hp <= 0 ? "down" : "")} title={`${names[a.species]} · ${Math.ceil(a.hp)}/${a.maxHp}`}>
                <Portrait id={a.species} size={30} />
                <div className="memberMeta">
                  <strong>{names[a.species]}</strong>
                  <div className={"bar " + hpTone(a.hp / a.maxHp)}><i style={{ width: Math.max(0, (a.hp / a.maxHp) * 100) + "%" }} /></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="topCenterStack">
        {boss && (
          <div className="bossbar" role="status">
            <div className="bossHead">
              <strong>{boss.encounterId === "venture-boss" && stage?.boss ? stage.boss.title : names[boss.species] || "Guardião"}</strong>
              <span>{boss.hp < boss.maxHp / 2 ? "Guardião · em fúria" : "Guardião"}</span>
            </div>
            <div className="bar bossHpTrack"><i style={{ width: Math.max(0, (boss.hp / boss.maxHp) * 100) + "%" }} />{boss.conquest && <u style={{ left: boss.conquest.maxHp * 100 + "%" }} />}</div>
            <Effects a={boss} tick={r.tick} />
          </div>
        )}
        {!profile.tutorial && !remote && !r.mode && !paused && !r.choices && hint && (
          <div className="tutorialHint" role="status">
            <small>{tutorialStep + 1}/{onboarding.length}</small>
            <span>{hint[0]} <b>{hint[1]}</b></span>
            <button onClick={onDismissTutorial}>Dispensar</button>
          </div>
        )}
        {message && <div key={message.key} className={"eventfeed " + message.tone} aria-live="polite">{message.text}</div>}
      </div>

      <aside className={"objective " + (collapsed ? "collapsed" : "")}>
        <div className="mapFrame">
          {!collapsed && <FieldMap run={r} />}
          <button className="miniToggle" onClick={(e) => { e.currentTarget.blur(); setCollapsed((v) => !v); }} aria-label={collapsed ? "Expandir minimapa" : "Recolher minimapa"}>
            {collapsed ? "+" : "−"}
          </button>
        </div>
        <div className="hud goalCard">
          <strong>{!expedition ? ({ training: "Treino livre", survivors: "Defesa de 3 minutos", endless: "Sem fim", bossrush: "Prova dos guardiões" } as Record<string, string>)[r.mode || ""] : research ? place.research : "Controle de selvagens"}</strong>
          {stage ? (
            <div className="stageCard">
              <p><b>{stage.title}</b></p>
              {stage.targets && stage.kind !== "align" && <p>{r.venture!.lit.length} de {stage.targets.length}{r.venture!.deadline ? ` · ${Math.max(0, Math.ceil((r.venture!.deadline - r.tick) / 60))} s` : ""}</p>}
              {stage.kind === "align" && r.venture!.turn && (
                <ul className="dials">{stage.targets!.map((d, i) => <li key={d} className={r.venture!.read.includes(`sign-${i + 1}`) && r.venture!.turn![d] === r.venture!.want![d] ? "good" : ""}>Disco {i + 1}: {bearings[r.venture!.turn![d]]} → {r.venture!.read.includes(`sign-${i + 1}`) ? bearings[r.venture!.want![d]] : "?"}</li>)}</ul>
              )}
              {r.venture!.tide !== undefined && <p>Maré {r.venture!.tide ? "alta" : "baixa"}</p>}
              {gust && <p className="order">{gusting(r, gust) ? "Rajada: esquive para atravessar" : "O vento parou por um instante"}</p>}
              {lanterns.length > 0 && stage.kind !== "boss" && <p className="order">Ordem: {lanterns.map((l, i) => (r.venture!.read.includes(`sign-${i + 1}`) ? symbolOf(l) : "?")).join(" → ")}</p>}
              <p className="fine">{stage.hint}</p>
            </div>
          ) : expedition ? (
            <p>
              {ready ? "Volte ao círculo e extraia" : research ? sealed(r) && !r.venture ? "Derrote o guardião que sela a relíquia" : place.hint : `Derrotados ${Math.min(5, r.defeated)} de 5`}
              {(ready || research) && (
                <span className="compass">
                  <i style={{ transform: `rotate(${(Math.atan2(goal.x - (active?.x || 0), -(goal.z - (active?.z || 0))) * 180) / Math.PI}deg)` }}>▲</i>
                  {Math.round(far)} m
                </span>
              )}
            </p>
          ) : (
            <p>{r.mode === "survivors" ? `${Math.max(0, 180 - Math.floor(r.tick / 60))} s restantes` : r.mode === "bossrush" ? `Onda ${r.wave || 1} de 3` : `Derrotados ${r.defeated}`}</p>
          )}
          {expedition && !quest && samples.length > 0 && <p>Amostras {samples.filter((p) => r.opened?.includes(p.id)).length} de {samples.length} · baú {r.opened?.includes("cache") ? "aberto" : "não achado"}</p>}
          {r.pending.length > 0 && <p className="pendingLine"><Icon name="orb" size={14} /> {r.pending.length} a registrar na extração</p>}
        </div>
      </aside>

      {room && <div className="hud roomTag" role="status">{({ lab: "Laboratório", supply: "Posto de Suprimentos", clinic: "Clínica" } as Record<string, string>)[room.id]}</div>}
      {growing.length > 0 && (later === growTicket ? (
        <button type="button" className="hud growChip" onClick={(e) => { e.currentTarget.blur(); setLater(0); }}>Evolução guardada <kbd>{keyLabel(bind.evolve)}</kbd></button>
      ) : (
        <div className="hud growCard" role="group" aria-label="Evolução disponível">
          <strong>Evolução disponível</strong>
          {growing.map((a) => {
            const forms = growthOf(a);
            return (
              <div key={a.id} className="growRow">
                <span><Portrait id={a.species} size={30} /> {names[a.species]}</span>
                {forms.map((to) => (
                  <button key={to} type="button" disabled={growthProblem(a, to) === "caido"} onClick={(e) => { e.currentTarget.blur(); onEvolve(a.id, to); }}><Portrait id={to} size={30} /> {names[to]}</button>
                ))}
              </div>
            );
          })}
          <button type="button" className="quiet" onClick={(e) => { e.currentTarget.blur(); setLater(growTicket); }}>Adiar</button>
          <small>{keyLabel(bind.evolve)} evolui a primeira da lista. A luta continua; o direito vale até o fim da saída.</small>
        </div>
      ))}

      {offer && (
        <div className="hud offerCard" role="group" aria-label="Escolha uma melhoria">
          <strong>Nível {r.level} · escolha uma melhoria <small>{Math.max(0, Math.ceil((offer.until - r.tick) / 60))} s</small></strong>
          <div>
            {offer.options.map((o, i) => (
              <button key={o} type="button" onClick={(e) => { e.currentTarget.blur(); onChooseOffer(offer.id, i); }}><kbd>{i + 2}</kbd> {upgradeLabels[o]}</button>
            ))}
          </div>
          <small>A luta continua. Sem escolha, vale a primeira.</small>
        </div>
      )}

      {(poi || atRelic || atExit) && (
        <div className="prompt"><kbd>{keyLabel(bind.interact)}</kbd>{poi ? (line ? (r.tick >= line.bite ? "Puxar agora!" : "Espere a boia afundar") : poi.kind === "lantern" ? `Acender a lanterna · ${symbolOf(poi.id)}` : poi.kind === "dial" && r.venture?.turn ? `Girar o disco ${poi.id.slice(-1)} · ${bearings[r.venture.turn[poi.id]]}` : poi.kind === "dock" ? (r.world.biome === "base" ? "Falar com o barqueiro" : ready ? "Embarcar e extrair" : "Barca para a base") : poiPrompts[poi.kind]) : atRelic ? "Investigar relíquia" : "Iniciar extração"}</div>
      )}
      {target && r.mode !== "training" && (!target.boss || target.conquest) && (target.hp < target.maxHp || capturable) && (
        <div className={"hud captureCard " + (capturable ? "ready" : "")} aria-label="Captura">
          <Portrait id={target.species} size={34} />
          <div>
            <strong>{names[target.species]}</strong>
            <div className="bar"><i style={{ width: (target.hp / target.maxHp) * 100 + "%" }} /><u style={{ left: (target.conquest?.maxHp ?? 0.7) * 100 + "%" }} /></div>
            <small>{capturable ? <><kbd>{keyLabel(bind.capture)}</kbd> {captureChance(target) === 1 ? "Captura garantida" : `Chance de ${Math.round(captureChance(target) * 100)}%`}</> : rejections[reason || ""]}</small>
          </div>
        </div>
      )}

      <div className="hud actionbar" aria-label="Barra de ações">
        <Slot icon="attack" name="Ataque" hotkey="Clique" cd={active?.cooldown} max={basic.basicCooldown} title="Ataque básico na direção do cursor" onUse={() => onTriggerAction("attack")} />
        <Slot icon={typeIcon(tech.type)} name={tech.name} hotkey={keyLabel(bind.skill)} cd={active?.skillCd} max={tech.cooldown} tone={elements[tech.type]} title={`${tech.name} · ${typeNames[tech.type] || tech.type} · poder ${tech.power} · alcance ${tech.range} m · ${tech.text}`} onUse={() => onTriggerAction("skill")} />
        <Slot icon="dodge" name="Esquiva" hotkey={keyLabel(bind.dodge)} cd={active?.dodgeCd} max={2} title="Avanço curto com invulnerabilidade" onUse={() => onTriggerAction("dodge")} />
        {party.length > 1 && !remote && (
          <Slot icon="swap" name="Trocar" hotkey={`${keyLabel(bind.previous)} ${keyLabel(bind.next)}`} cd={r.swapCd} max={5} title="Trocar quem lidera a equipe" onUse={() => onTriggerAction("swap")} />
        )}
        <span className="barSplit" />
        <Slot icon="interact" name="Interagir" hotkey={keyLabel(bind.interact)} state={poi || atRelic || atExit ? "highlight" : "muted"} title="Coletar, abrir, investigar ou extrair" onUse={() => onTriggerAction("interact")} />
        <Slot icon="orb" name="Capturar" hotkey={keyLabel(bind.capture)} count={r.balls} state={capturable ? "highlight" : "muted"} title="Selvagem a até 5,5 m com 70% de vida ou menos" onUse={() => onTriggerAction("capture")} />
        {belt.length > 0 && <span className="barSplit" />}
        {belt.map((slot, i) => {
          const d = item(slot.item)!,
            why = active && useProblem(r, active, slot.item),
            action = `item${i + 1}` as HudAction & keyof typeof bind;
          return (
            <button key={slot.item} type="button" className={"actionSlot itemSlot " + (why ? "muted" : "")} title={`${d.name}: ${d.description}`} aria-label={`${d.name} · ${keyLabel(bind[action])} · ${slot.quantity} restantes`} onClick={(e) => { e.currentTarget.blur(); onTriggerAction(action); }}>
              <span className="slotFace"><ItemIcon id={slot.item} size={44} /><i className="slotCount">{slot.quantity}</i></span>
              <kbd>{keyLabel(bind[action])}</kbd>
              <strong>{d.name.replace(/^(Fruta|Tônico de|Tônico|Infusão de) /, "")}</strong>
            </button>
          );
        })}
        <div className="actionUtils">
          <button type="button" className={"utilBtn " + (profile.settings.autoAttack ? "on" : "")} aria-pressed={profile.settings.autoAttack} onClick={(e) => { e.currentTarget.blur(); onToggleAutoAttack(); }}>
            {profile.settings.autoAttack ? "Auto: ON" : "Auto: OFF"}
          </button>
          <button type="button" className="utilBtn" onClick={() => setMapOpen(!mapOpen)}><kbd>Tab</kbd> Mapa</button>
          <button type="button" className="utilBtn" onClick={() => onPause(!paused)}><kbd>Esc</kbd> Pausa</button>
        </div>
      </div>
    </div>
  );
}
