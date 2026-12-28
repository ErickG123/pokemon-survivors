import {
  authorizeExclusive,
  entriesOf,
  exclusiveSpecies,
  selectNormal,
  type EncounterContext,
  type Rarity,
  type Zone,
} from "../../game-content/src/encounters";
import { riskOf } from "../../game-content/src/foes";
import { toughen } from "./foes";
import { openSpot, walkable } from "./movement";
import {
  distance,
  emit,
  makeActor,
  random,
  type Actor,
  type Point,
  type Run,
  type World,
} from "./types";

/** Sala em que o ponto está, quando o mundo tem interiores. */
export const roomAt = (w: World, p: Point) => w.rooms?.find((q) => Math.abs(p.x - q.x) <= q.w / 2 + 0.5 && Math.abs(p.z - q.z) <= q.d / 2 + 0.5);

export function environment(r: Run) {
  if (r.world.indoor) return { night: 0.62, rain: false };
  const lead = r.world.rooms && r.actors.filter((a) => a.team === "party")[r.active];
  if (lead && roomAt(r.world, lead)) return { night: 0, rain: false };
  const phase = (r.tick % 21600) / 21600;
  return {
    night: Math.max(0, Math.sin((phase - 0.25) * Math.PI * 2)),
    rain: Math.floor((r.tick + r.world.seed * 7) / 3600) % 3 === 1,
  };
}

export function encounterContext(r: Run, p: Point, zone?: Zone): EncounterContext {
  const env = environment(r);
  const biome = r.world.biome || "unknown";
  return {
    biome,
    risk: riskOf(r.world.layout),
    zone: zone ||
      (biome === "coast" && p.x >= 8
        ? "shore"
        : p.z < 0 && biome === "forest"
          ? "grove"
          : "trail"),
    weather: env.rain ? "rain" : "clear",
    time: env.night > 0.5 ? "night" : "day",
    mode: r.mode || "expedition",
    level: r.level,
  };
}

function spawnSpace(r: Run, p: Point) {
  return (
    walkable(r.world, p) &&
    !r.actors.some((a) => a.hp > 0 && distance(a, p) < 2.4)
  );
}

function addEncounter(
  r: Run,
  species: number,
  p: Point,
  id: string,
  rarity: Rarity,
  capturable: boolean,
  boss = false,
): Actor {
  const next = Math.max(...r.actors.map((a) => a.id)) + 1;
  const a = makeActor(next, species, "wild", p, boss);
  Object.assign(a, { encounterId: id, spawnReason: id, rarity, capturable });
  toughen(r, a);
  r.actors.push(a);
  r.encounterHistory ??= {};
  r.encounterHistory[id] = {
    count: (r.encounterHistory[id]?.count || 0) + 1,
    tick: r.tick,
  };
  emit(r, { kind: "spawn", from: next, at: { ...p }, type: id });
  return a;
}

export function spawnNormal(r: Run, p: Point, zone?: Zone) {
  if (!spawnSpace(r, p)) return false;
  const ctx = encounterContext(r, p, zone);
  const open = entriesOf(r.cast).filter((e) => {
    const history = r.encounterHistory?.["fauna-" + e.species];
    return (
      r.actors.filter(
        (a) => a.hp > 0 && a.encounterId === "fauna-" + e.species,
      ).length < e.limit &&
      (!history || r.tick - history.tick >= e.cooldown * 60)
    );
  });
  const entry = selectNormal(ctx, random(r), open);
  if (!entry) return false;
  addEncounter(r, entry.species, p, "fauna-" + entry.species, entry.rarity, entry.capturable);
  return true;
}

/** Grupo fixo de uma sala. São criaturas comuns: podem ser capturadas como qualquer outra. */
export function spawnPack(r: Run, species: number, at: Point, n: number) {
  for (let i = 0; i < n; i++) {
    const t = i * 2.4,
      p = openSpot(r.world, { x: at.x + Math.cos(t) * i * 2.6, z: at.z + Math.sin(t) * i * 2.6 });
    addEncounter(r, species, p, "pack-" + species, "uncommon", true);
  }
}
/** Chefe de incursão: espécie e lugar vêm da etapa em curso, nunca de um sorteio. */
export function spawnBoss(r: Run, species: number, at: Point, conquest?: Actor["conquest"]): Actor | undefined {
  const p = openSpot(r.world, at),
    ok = authorizeExclusive({ id: "venture-boss", species, boss: species, mode: r.mode || "expedition", location: "anchor", gate: "stage", gateSatisfied: !!r.venture, appearances: r.encounterHistory?.["venture-boss"]?.count || 0, elapsed: 0 });
  if (!ok) return;
  const a = addEncounter(r, species, p, "venture-boss", "exclusive", !!conquest, true);
  if (conquest) a.conquest = conquest;
  return a;
}

export function spawnExclusive(
  r: Run,
  id: string,
  p: Point,
  location: string,
  gate: string,
  gateSatisfied: boolean,
) {
  const species = exclusiveSpecies(id, r.world.layout || "forest");
  if (!species) return false;
  const history = r.encounterHistory?.[id];
  const validLocation =
    location === "objective"
      ? distance(p, r.world.objective) < 3
      : location === "arena"
        ? distance(p, { x: r.world.spawn.x, z: r.world.spawn.z - 8 }) < 6
        : location === "training" &&
          distance(
            p,
            r.actors.find((a) => a.team === "party") || r.world.spawn,
          ) < 12;
  const definition = authorizeExclusive({
    id,
    species,
    layout: r.world.layout || "forest",
    mode: r.mode || "expedition",
    location,
    gate,
    gateSatisfied: gateSatisfied && validLocation,
    appearances: history?.count || 0,
    elapsed: history ? (r.tick - history.tick) / 60 : 0,
  });
  if (!definition || !spawnSpace(r, p)) return false;
  return !!addEncounter(
    r,
    species,
    p,
    id,
    id === "training-target" ? "exclusive" : "elite",
    definition.capturable,
    id !== "training-target",
  );
}
