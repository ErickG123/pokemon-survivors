import {
  authorizeExclusive,
  normalEncounters,
  selectNormal,
  type EncounterContext,
  type Rarity,
} from "../../game-content/src/encounters";
import { toughen } from "./foes";
import { walkable } from "./movement";
import {
  distance,
  emit,
  makeActor,
  random,
  type Point,
  type Run,
} from "./types";

export function environment(r: Run) {
  const phase = (r.tick % 21600) / 21600;
  return {
    night: Math.max(0, Math.sin((phase - 0.25) * Math.PI * 2)),
    rain: Math.floor((r.tick + r.world.seed * 7) / 3600) % 3 === 1,
  };
}

export function encounterContext(r: Run, p: Point): EncounterContext {
  const env = environment(r);
  const biome = r.world.biome || "unknown";
  return {
    biome,
    zone:
      biome === "coast" && p.x >= 8
        ? "shore"
        : p.z < 0 && biome === "forest"
          ? "grove"
          : "trail",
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
) {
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
  return true;
}

export function spawnNormal(r: Run, p: Point) {
  if (!spawnSpace(r, p)) return false;
  const ctx = encounterContext(r, p);
  const eligible = normalEncounters.filter((e) => {
    const history = r.encounterHistory?.["fauna-" + e.species];
    return (
      r.actors.filter(
        (a) => a.hp > 0 && a.encounterId === "fauna-" + e.species,
      ).length < e.limit &&
      (!history || r.tick - history.tick >= e.cooldown * 60)
    );
  });
  const entry = selectNormal(ctx, random(r), eligible);
  return entry
    ? addEncounter(
        r,
        entry.species,
        p,
        "fauna-" + entry.species,
        entry.rarity,
        entry.capturable,
      )
    : false;
}

export function spawnExclusive(
  r: Run,
  id: string,
  p: Point,
  location: string,
  gate: string,
  gateSatisfied: boolean,
) {
  const species = id === "training-target" ? 930 : 900;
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
    biome: r.world.biome || "unknown",
    mode: r.mode || "expedition",
    location,
    gate,
    gateSatisfied: gateSatisfied && validLocation,
    appearances: history?.count || 0,
    elapsed: history ? (r.tick - history.tick) / 60 : 0,
  });
  if (!definition || !spawnSpace(r, p)) return false;
  return addEncounter(
    r,
    species,
    p,
    id,
    id === "training-target" ? "exclusive" : "elite",
    definition.capturable,
    id !== "training-target",
  );
}
