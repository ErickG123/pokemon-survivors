// Partidas completas no núcleo real, com dois perfis de jogador simulado. Mede dificuldade; não substitui pessoas.
// Uso: pnpm qa:balance   →  docs/qa/v7/balance.json
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createExpedition, distance, nextWaypoint, step, type Actor, type Command, type Mode, type World } from "../packages/game-core/src/index";
import { campaignMissions } from "../packages/game-content/src/campaign";
import { playableWorlds, worldOfRegion } from "../packages/game-content/src/worlds";

const load = createRequire(import.meta.url),
  worlds = playableWorlds.map((w) => load(`../apps/web/src/${w.file === "forest" ? "world" : w.file}.json`) as World);
const flags = ["ch1_cleared", "ch2_cleared", "ch3_cleared", "ch4_cleared", "ch5_cleared"],
  idle: Command = { move: { x: 0, z: 0 }, aim: { x: 0, z: 0 } },
  tries = Number(process.env.QA_TRIES || 6);
type Skill = "atento" | "distraido";

function play(world: World, o: { mode?: Mode; contract?: "research" | "defense"; missionId?: string }, team: number[], coop: boolean, skill: Skill, seed: number) {
  const r = createExpedition(world, { team, coop, flags, ...o });
  r.rng = (seed * 2654435761) >>> 0;
  const memory = new Map<number, { cmd: Command; until: number }>();
  const act = (p: Actor): Command => {
    const known = memory.get(p.id);
    // Reação humana: decide de novo a cada 0,2 s (atento) ou 0,5 s (distraído).
    if (known && r.tick < known.until) return { ...known.cmd, dodge: false, interact: false };
    const foe = r.actors.filter((a) => a.team === "wild" && a.hp > 0).sort((a, b) => distance(a, p) - distance(b, p))[0],
      expedition = !r.mode,
      research = r.contract === "research",
      ready = expedition && (research ? r.progress >= 1 : r.defeated >= 5),
      goal = ready ? r.world.exit : expedition && research ? r.world.objective : foe || r.world.spawn,
      near = distance(p, goal),
      stop = ready || (expedition && research) ? 1.8 : 3.2,
      to = nextWaypoint(r.world, p, goal),
      threat = skill === "atento" ? r.actors.find((a) => a.team === "wild" && a.hp > 0 && a.windup > 0 && a.windup < 0.35 && distance(a, p) < (a.attack?.reach || 2) + 1) : undefined,
      shot = skill === "atento" ? r.shots?.find((s) => s.team === "wild" && distance(s, p) < 2.6) : undefined;
    const side = threat ? { x: threat.attack?.dir.z ?? 1, z: -(threat.attack?.dir.x ?? 0) } : { x: shot?.dir.z ?? 1, z: -(shot?.dir.x ?? 0) };
    const away = threat?.attack?.kind === "slam" ? { x: p.x - threat.x, z: p.z - threat.z } : side;
    // Atento, luta antes de seguir; distraído, passa correndo.
    const fight = skill === "atento" && foe && distance(foe, p) < 7 && !ready;
    const cmd: Command = {
      move: threat || shot ? away : fight ? (distance(foe, p) > 3 ? { x: foe.x - p.x, z: foe.z - p.z } : { x: 0, z: 0 }) : near > stop ? { x: to.x - p.x, z: to.z - p.z } : { x: 0, z: 0 },
      aim: foe || goal,
      autoAttack: true,
      skill: skill === "atento" && !!foe && distance(foe, p) < 6,
      dodge: !!(threat || shot),
      interact: near < 2.9 && r.phase === "active",
      ...(p.offers?.[0] ? { offer: p.offers[0].id, upgrade: 0 } : {}),
    };
    memory.set(p.id, { cmd, until: r.tick + (skill === "atento" ? 12 : 30) });
    return cmd;
  };
  while (!r.result && r.tick < 60 * 60 * 6) {
    const party = r.actors.filter((a) => a.team === "party");
    if (r.choices) step(r, { ...idle, upgrade: 0 });
    else if (coop) step(r, idle, Object.fromEntries(party.map((p) => [p.id, act(p)])));
    else step(r, act(party[r.active]));
  }
  const party = r.actors.filter((a) => a.team === "party");
  return { won: r.result?.outcome === "success", seconds: r.tick / 60, left: party.reduce((s, a) => s + a.hp / a.maxHp, 0) / party.length, level: r.level };
}
const mean = (v: number[]) => Math.round((v.reduce((a, b) => a + b, 0) / Math.max(1, v.length)) * 100) / 100;
const rows: Record<string, unknown>[] = [];
const measure = (name: string, world: World, o: Parameters<typeof play>[1]) => {
  for (const [crew, coop] of [[[906], false], [[906, 909, 912], false], [[906, 909, 912], true]] as const)
    for (const skill of ["atento", "distraido"] as const) {
      const all = Array.from({ length: tries }, (_, i) => play(world, o, [...crew], coop, skill, i + 1));
      rows.push({ name, crew: coop ? "coop 3" : `solo ${crew.length}`, skill, wins: `${all.filter((v) => v.won).length}/${tries}`, seconds: Math.round(mean(all.map((v) => v.seconds))), lifeLeft: mean(all.map((v) => v.left)), level: mean(all.map((v) => v.level)) });
    }
};
for (const m of campaignMissions) measure(m.id, worlds[worldOfRegion(m.regionId)], { contract: m.contract, missionId: m.id });
for (const mode of ["survivors", "bossrush"] as const) for (const i of [0, 5]) measure(`${mode} ${playableWorlds[i].file}`, worlds[i], { mode });
mkdirSync(new URL("../docs/qa/v7/", import.meta.url), { recursive: true });
writeFileSync(new URL("../docs/qa/v7/balance.json", import.meta.url), JSON.stringify({ date: new Date().toISOString(), tries, rows }, null, 1));
for (const r of rows) console.log(Object.values(r).join(" | "));
