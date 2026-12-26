import React, { useState } from "react";
import type { Actor, Run } from "../../../../packages/game-core/src/index";
import { names, technique } from "../../../../packages/game-content/src/index";
import type { Profile } from "../../../../packages/contracts/src/index";
import { FieldMap } from "../FieldMap";
import { Portrait } from "./Portrait";

export function HudRoot({
  run: r,
  party,
  active,
  profile,
  paused,
  remote,
  tutorialStep,
  mapOpen,
  setMapOpen,
  onPause,
  onDismissTutorial,
  onToggleAutoAttack,
  onTriggerAction,
  keyLabel,
}: {
  run: Run;
  party: Actor[];
  active?: Actor;
  profile: Profile;
  paused: boolean;
  remote: boolean;
  tutorialStep: number;
  mapOpen: boolean;
  setMapOpen: (v: boolean) => void;
  onPause: (v: boolean) => void;
  onDismissTutorial: () => void;
  onToggleAutoAttack: () => void;
  onTriggerAction: (action: "skill" | "dodge" | "interact" | "capture" | "swap") => void;
  keyLabel: (key: string) => string;
}) {
  const [minimapCollapsed, setMinimapCollapsed] = useState(false);
  const boss = r.actors.find((a) => a.team === "wild" && a.boss && a.hp > 0);
  const distToObj = active
    ? Math.hypot(active.x - r.world.objective.x, active.z - r.world.objective.z)
    : 99;
  const distToExit = active
    ? Math.hypot(active.x - r.world.exit.x, active.z - r.world.exit.z)
    : 99;
  const nearCapturable = active
    ? r.actors.some(
        (a) =>
          a.team === "wild" &&
          a.hp > 0 &&
          !a.boss &&
          a.capturable !== false &&
          a.hp <= a.maxHp * 0.7 &&
          Math.hypot(a.x - active.x, a.z - active.z) <= 5.5,
      )
    : false;
  const nearInteract =
    (r.contract === "research" && r.progress === 0 && distToObj < 3.2) ||
    ((r.contract === "research" ? r.progress >= 1 : r.defeated >= 5) &&
      distToExit < 3.2);

  const activeTech = technique(active?.species || 906);
  const bind = profile.settings.bindings;
  const xpPct = Math.min(100, Math.round((r.xp / (r.level * 30)) * 100));

  const recentFeed = r.events
    .filter(
      (e) =>
        [
          "capture",
          "capture_reject",
          "escape",
          "objective",
          "evolve",
          "status",
          "pickup",
        ].includes(e.kind) && r.tick - e.tick < 180,
    )
    .slice(-1)
    .map((e) => {
      if (e.kind === "capture_reject") {
        return (
          {
            sem_esferas: "Sem esferas de captura",
            sem_alvo: "Nenhum selvagem ao alcance",
            especie_exclusiva: "Espécie exclusiva não capturável",
            hp_alto: "Enfraqueça mais o alvo (HP <= 70%)",
          }[e.type || ""] || "Captura indisponível"
        );
      }
      return (
        {
          capture: "Captura pendente",
          escape: "O selvagem escapou",
          objective: "Objetivo concluído",
          evolve: "Evolução temporária",
          status: "Estado aplicado",
          pickup: "Item coletado para a bolsa",
        } as Record<string, string>
      )[e.kind];
    })[0];

  return (
    <>
      <div className="hud teamhud" aria-label="Status da equipe">
        {party.map((a, i) => (
          <div
            key={a.id}
            className={"memberhud " + (i === r.active ? "active" : "")}
          >
            <Portrait id={a.species} size={30} />
            <div className="memberMeta">
              <div className="memberTitle">
                <strong>{names[a.species]}</strong>
                <small>
                  {Math.ceil(a.hp)}/{a.maxHp}
                </small>
              </div>
              <div className="bar">
                <i
                  style={{
                    width: Math.max(0, (a.hp / a.maxHp) * 100) + "%",
                  }}
                />
              </div>
            </div>
          </div>
        ))}
        <div className="xpRow">
          <span>NV {r.level}</span>
          <div className="xpBar">
            <i style={{ width: xpPct + "%" }} />
          </div>
          <span>{r.xp} XP</span>
        </div>
      </div>

      <div className="topCenterStack">
        {boss && (
          <div className="hud bossbar" role="status">
            <div className="bossHead">
              <strong>{names[boss.species] || "Guardião"} · ELITE</strong>
              <span>
                {Math.ceil(boss.hp)} / {boss.maxHp}
              </span>
            </div>
            <div className="bar bossHpTrack">
              <i
                style={{
                  width: Math.max(0, (boss.hp / boss.maxHp) * 100) + "%",
                }}
              />
            </div>
          </div>
        )}
        {!profile.tutorial && !remote && !r.mode && !paused && !r.choices && (
          <div className="tutorialHint">
            <span>
              {
                [
                  "Mova-se com " +
                    keyLabel(bind.up) +
                    " / " +
                    keyLabel(bind.left) +
                    " / " +
                    keyLabel(bind.down) +
                    " / " +
                    keyLabel(bind.right),
                  "Clique no terreno para atacar ou use " +
                    keyLabel(bind.skill),
                  "Enfraqueça um selvagem e use " +
                    keyLabel(bind.capture) +
                    " para capturar. Investigue a ruína.",
                  "Retorne ao círculo e use " +
                    keyLabel(bind.interact) +
                    " para extrair.",
                ][tutorialStep]
              }
            </span>
            <button onClick={onDismissTutorial}>Dispensar</button>
          </div>
        )}
        {recentFeed && (
          <div className="eventfeed" aria-live="polite">
            {recentFeed}
          </div>
        )}
      </div>

      <aside
        className={
          "hud objective " + (minimapCollapsed ? "collapsed" : "")
        }
      >
        <div className="objHeader">
          <div className="eyebrow">CONTRATO</div>
          <button
            className="miniToggle"
            onClick={() => setMinimapCollapsed((v) => !v)}
            aria-label={
              minimapCollapsed ? "Expandir minimapa" : "Recolher minimapa"
            }
          >
            {minimapCollapsed ? "+" : "−"}
          </button>
        </div>
        <strong>
          {r.contract === "research"
            ? "Pesquisa na floresta"
            : "Controle de selvagens"}
        </strong>
        <p>
          {r.contract === "research"
            ? r.progress
              ? "Ruína investigada · retorne ao círculo"
              : "Investigue a ruína · " + keyLabel(bind.interact)
            : "Derrotados " + r.defeated + "/5"}
        </p>
        {!minimapCollapsed && (
          <>
            <FieldMap run={r} />
            <div className="compass">
              <span
                style={{
                  display: "inline-block",
                  transform:
                    "rotate(" +
                    (Math.atan2(
                      r.world.objective.x - (active?.x || 0),
                      -(r.world.objective.z - (active?.z || 0)),
                    ) *
                      180) /
                      Math.PI +
                    "deg)",
                }}
              >
                ▲
              </span>{" "}
              {Math.round(distToObj)} m
            </div>
          </>
        )}
      </aside>

      <div className="hud actionbar" aria-label="Barra de ações">
        <button
          className="actionSlot ready"
          type="button"
          title="Ataque básico (Clique no terreno)"
          onClick={() => onTriggerAction("skill")}
        >
          <kbd>Clique</kbd>
          <strong>Ataque</strong>
          <small>Pronto</small>
        </button>

        <button
          className={
            "actionSlot " + ((active?.skillCd || 0) > 0 ? "cooling" : "ready")
          }
          type="button"
          title={`${activeTech.name} · ${activeTech.type} · Poder ${activeTech.power}`}
          onClick={() => onTriggerAction("skill")}
        >
          <kbd>{keyLabel(bind.skill)}</kbd>
          <strong>{activeTech.name}</strong>
          <small>
            {(active?.skillCd || 0) > 0
              ? active!.skillCd.toFixed(1) + " s"
              : "Pronta"}
          </small>
        </button>

        <button
          className={
            "actionSlot " + ((active?.dodgeCd || 0) > 0 ? "cooling" : "ready")
          }
          type="button"
          title="Esquiva com invulnerabilidade"
          onClick={() => onTriggerAction("dodge")}
        >
          <kbd>{keyLabel(bind.dodge)}</kbd>
          <strong>Esquiva</strong>
          <small>
            {(active?.dodgeCd || 0) > 0
              ? active!.dodgeCd.toFixed(1) + " s"
              : "Pronta"}
          </small>
        </button>

        {party.length > 1 && (
          <button
            className={"actionSlot " + (r.swapCd > 0 ? "cooling" : "ready")}
            type="button"
            title="Trocar Pokémon ativo"
            onClick={() => onTriggerAction("swap")}
          >
            <kbd>
              {keyLabel(bind.previous)}/{keyLabel(bind.next)}
            </kbd>
            <strong>Trocar</strong>
            <small>{r.swapCd > 0 ? r.swapCd.toFixed(1) + " s" : "Pronta"}</small>
          </button>
        )}

        <button
          className={
            "actionSlot " + (nearInteract ? "highlight" : "muted")
          }
          type="button"
          onClick={() => onTriggerAction("interact")}
        >
          <kbd>{keyLabel(bind.interact)}</kbd>
          <strong>Interagir</strong>
          <small>{nearInteract ? "Disponível" : "Longe"}</small>
        </button>

        <button
          className={
            "actionSlot " +
            (nearCapturable && r.balls > 0 ? "highlight" : "muted")
          }
          type="button"
          onClick={() => onTriggerAction("capture")}
        >
          <kbd>{keyLabel(bind.capture)}</kbd>
          <strong>Capturar</strong>
          <small>{r.balls} esferas</small>
        </button>

        <div className="actionUtils">
          <button
            type="button"
            className="utilBtn"
            onClick={onToggleAutoAttack}
          >
            {profile.settings.autoAttack ? "Auto: ON" : "Auto: OFF"}
          </button>
          <button
            type="button"
            className="utilBtn"
            onClick={() => setMapOpen(!mapOpen)}
          >
            <kbd>Tab</kbd> Mapa
          </button>
          <button
            type="button"
            className="utilBtn"
            onClick={() => onPause(!paused)}
          >
            <kbd>Esc</kbd> Pausa
          </button>
        </div>
      </div>
    </>
  );
}
