import { contained } from "./combat";
import { restricted } from "../../game-content/src/index";
import { sees } from "./movement";
import { distance, emit, nextId, random, tally, type Actor, type Point, type Run } from "./types";

/** Janela inteira da cena, em ticks: o alvo fica contido até o fim dela. */
export const CAPTURE_TICKS = 90;
/** Tick em que o desfecho é sorteado, depois do voo, da contenção e das três oscilações. */
const RESOLVE_TICKS = 82;
export const CAPTURE_RANGE = 5.5;
/** Até onde o HUD explica por que um selvagem próximo ainda não pode ser capturado. */
const NOTICE_RANGE = 9;

/** Impedimentos do próprio alvo, em qualquer distância. */
export function captureBlocker(a: Actor): string | undefined {
  if (a.conquest) return a.hp > a.maxHp * a.conquest.maxHp ? "chefe_forte" : undefined;
  if (a.boss || a.capturable === false) return "especie_exclusiva";
  if (a.hp > a.maxHp * 0.7) return "hp_alto";
}
/** Chance real usada no sorteio. */
export const captureChance = (a: Actor) => a.conquest?.chance ?? (a.hp <= a.maxHp * 0.35 ? 1 : 0.9);

/** Candidato e motivo, para a regra e para o HUD. O mais próximo elegível; sem elegível, o mais próximo com o motivo. */
export function captureCheck(r: Run, player: Point): { target?: Actor; reason?: string } {
  const near = r.actors
    .filter((a) => a.team === "wild" && a.hp > 0 && !contained(r, a) && distance(a, player) <= NOTICE_RANGE)
    .sort((a, b) => distance(a, player) - distance(b, player));
  const why = (a: Actor) =>
    captureBlocker(a) || (distance(a, player) > CAPTURE_RANGE ? "longe" : !sees(r.world, player, a) ? "obstruido" : undefined);
  const target = near.find((a) => !why(a)) || near.find((a) => !captureBlocker(a)) || near[0];
  if (!target) return { reason: "sem_alvo" };
  return { target, reason: why(target) || (r.balls > 0 ? undefined : "sem_esferas") };
}
/** Alvo ao alcance que a tecla de captura usaria agora. */
export function captureTarget(r: Run, player: Point): Actor | undefined {
  const { target } = captureCheck(r, player);
  return target && distance(target, player) <= CAPTURE_RANGE ? target : undefined;
}

/** Pedido: recusa sem custo, ou gasta uma esfera e prende o alvo. O desfecho ainda não existe. */
export function requestCapture(r: Run, player: Actor) {
  const { target, reason } = captureCheck(r, player);
  if (!target || reason) {
    emit(r, {
      kind: "capture_reject",
      from: player.id,
      type: r.balls > 0 ? reason : "sem_esferas",
      ...(target ? { to: target.id } : {}),
      at: target && reason !== "longe" ? { x: target.x, z: target.z } : { x: player.x, z: player.z },
    });
    return;
  }
  r.balls--;
  target.containedUntil = r.tick + CAPTURE_TICKS;
  target.windup = 0;
  delete target.attack;
  delete target.charge;
  const from = { x: player.x, z: player.z };
  const attempt = { id: nextId(r), by: player.id, target: target.id, at: r.tick, resolve: r.tick + RESOLVE_TICKS, from };
  (r.attempts ??= []).push(attempt);
  emit(r, { kind: "throw", from: player.id, to: target.id, toAt: from, at: { x: target.x, z: target.z }, amount: target.species, cast: attempt.id });
}

/** Resolve cada tentativa uma única vez, no tick dela. */
export function advanceCaptures(r: Run) {
  if (!r.attempts?.length) return;
  r.attempts = r.attempts.filter((t) => {
    if (r.tick < t.resolve) return true;
    const a = r.actors.find((v) => v.id === t.target);
    if (!a || a.hp <= 0) return false;
    const event = { from: t.by, to: a.id, toAt: t.from, at: { x: a.x, z: a.z }, cast: t.id };
    if (random(r) < captureChance(a)) {
      r.pending.push(a.species);
      ((r.caughtBy ??= {})[t.by] ??= []).push(a.species);
      tally(r, { id: t.by }, "caught");
      a.hp = 0;
      a.state = "down";
      r.xp += 8;
      emit(r, { ...event, kind: "capture", type: "capture", amount: a.species });
    } else {
      // Quem escapa volta alerta, com um instante de vantagem para o jogador.
      a.attackCd = Math.max(a.attackCd, 0.8);
      if (a.mind) Object.assign(a.mind, { mode: "hunt", until: 0 });
      emit(r, { ...event, kind: "escape", type: "escape" });
    }
    return false;
  });
}

/** O que um participante leva para casa: capturas comuns são do grupo; a de um encontro restrito é só de quem conteve. */
export const capturedBy = (r: Run, id: number) => r.pending.filter((s) => !restricted(s) || !!r.caughtBy?.[id]?.includes(s));
