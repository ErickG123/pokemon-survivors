import type { defaultBindings } from "../../../packages/contracts/src/index";

type Bindings = typeof defaultBindings;
const DEAD = 0.28;
/** Botões do mapeamento padrão do navegador, ligados às mesmas ações do teclado. */
const buttons: Partial<Record<number, keyof Bindings>> = { 0: "dodge", 1: "interact", 3: "skill", 4: "previous", 5: "next", 6: "capture", 8: "evolve", 12: "item1", 13: "item2", 14: "item3", 15: "item4" };
export type PadFrame = {
  /** Teclas virtuais mantidas neste quadro. */
  held: Set<string>;
  /** Teclas virtuais apertadas agora. */
  pressed: Set<string>;
  attack: boolean;
  aim?: { x: number; z: number };
  pause: boolean;
};
let before: boolean[] = [],
  steered = 0;
/** Lê o primeiro controle no mapeamento padrão. Sem controle, devolve nada e o teclado segue igual. */
export function readPad(bind: Bindings): PadFrame | undefined {
  const pad = [...(navigator.getGamepads?.() || [])].find((g) => g?.connected && g.mapping === "standard");
  if (!pad) {
    before = [];
    return;
  }
  const down = pad.buttons.map((b) => b.pressed || b.value > 0.5),
    fresh = (i: number) => !!down[i] && !before[i],
    held = new Set<string>(),
    pressed = new Set<string>();
  const [lx = 0, ly = 0, rx = 0, ry = 0] = pad.axes;
  if (lx < -DEAD) held.add(bind.left);
  if (lx > DEAD) held.add(bind.right);
  if (ly < -DEAD) held.add(bind.up);
  if (ly > DEAD) held.add(bind.down);
  for (const [i, action] of Object.entries(buttons)) {
    if (down[Number(i)]) held.add(bind[action!]);
    if (fresh(Number(i))) pressed.add(bind[action!]);
  }
  const frame: PadFrame = { held, pressed, attack: !!down[2] || !!down[7], pause: fresh(9), ...(Math.hypot(rx, ry) > DEAD ? { aim: { x: rx, z: ry } } : {}) };
  navigate(fresh, ly, lx);
  before = down;
  return frame;
}
/** Em telas e diálogos o direcional anda pelos botões e A confirma. */
function navigate(fresh: (i: number) => boolean, ly: number, lx: number) {
  const scope = document.querySelector<HTMLElement>(".modal .dialog") || (document.querySelector(".hudRoot") ? null : document.querySelector<HTMLElement>("main"));
  if (!scope) return;
  const now = performance.now(),
    pushed = Math.max(Math.abs(ly), Math.abs(lx)) > 0.6 && now - steered > 190,
    step = fresh(13) || fresh(15) || (pushed && (ly > 0.6 || lx > 0.6)) ? 1 : fresh(12) || fresh(14) || (pushed && (ly < -0.6 || lx < -0.6)) ? -1 : 0;
  if (step) {
    steered = now;
    const all = [...scope.querySelectorAll<HTMLElement>("button:not(:disabled),input,select")].filter((e) => e.offsetParent);
    const i = all.indexOf(document.activeElement as HTMLElement);
    all[(i + step + all.length) % all.length]?.focus();
  }
  if (fresh(0)) (document.activeElement as HTMLElement | null)?.closest<HTMLElement>("button,input")?.click();
}
