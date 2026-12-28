import type { Actor, Run } from "../../../packages/game-core/src/index";
import type { LessonId } from "../../../packages/game-content/src/lessons";
import type { defaultBindings } from "../../../packages/contracts/src/index";
import { keyLabel } from "./ui-text";

type Keys = typeof defaultBindings;
/** Primeiros passos: cada um termina quando o núcleo registra o fato, nunca por tempo ou clique em "próximo". */
export const onboarding: { lesson: LessonId; text: (k: Keys) => [string, string]; done: (r: Run, me: Actor) => boolean }[] = [
  { lesson: "move", text: (k) => ["Siga a trilha:", [k.up, k.left, k.down, k.right].map(keyLabel).join(" ")], done: (r, me) => Math.hypot(me.x - r.world.spawn.x, me.z - r.world.spawn.z) > 2 },
  { lesson: "dodge", text: (k) => ["Esquive, passa ileso por golpes e tiros:", keyLabel(k.dodge)], done: (r, me) => r.events.some((e) => e.kind === "dodge" && e.from === me.id) },
  { lesson: "attack", text: () => ["Aponte para um selvagem e", "clique para atacar"], done: (r, me) => r.events.some((e) => e.kind === "hit" && e.from === me.id) },
  { lesson: "skill", text: (k) => ["Mais forte e com recarga, use a técnica:", keyLabel(k.skill)], done: (r, me) => r.events.some((e) => e.kind === "windup" && !!e.move && e.from === me.id) },
  { lesson: "capture", text: (k) => ["Enfraqueça até a barra ficar dourada e capture:", keyLabel(k.capture)], done: (r, me) => r.events.some((e) => e.kind === "throw" && e.from === me.id) },
  { lesson: "explore", text: (k) => ["Siga a seta até a relíquia e investigue:", keyLabel(k.interact)], done: (r) => r.progress > 0 },
  { lesson: "extract", text: (k) => ["Volte ao círculo de pedra e extraia:", keyLabel(k.interact)], done: (r) => r.phase === "extracting" || !!r.result },
];
