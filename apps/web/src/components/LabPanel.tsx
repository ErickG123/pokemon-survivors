import React, { useMemo, useState } from "react";
import { names, speciesIds } from "../../../../packages/game-content/src/index";
import {
  inspectEncounters,
  type EncounterContext,
  type EncounterMode,
} from "../../../../packages/game-content/src/encounters";
import { items, tiers } from "../../../../packages/game-content/src/items";
import { lootTables, oddsOf, type LootSource } from "../../../../packages/game-content/src/loot";
import { random } from "../../../../packages/game-core/src/index";
import { estimateSpeciesBalance } from "../../../../packages/game-content/src/progression-v6";

/** Chances reais por fonte e habitat, com o valor médio por sorteio. Só consulta: aqui nada é concedido. */
function LootOdds() {
  const [source, setSource] = useState<LootSource>("cache"),
    [biome, setBiome] = useState("forest");
  const table = lootTables[source],
    odds = oddsOf(source, biome),
    worth = odds.reduce((n, o) => n + o.chance * ((o.min + o.max) / 2) * (items[o.item].sell || 0), 0) * table.rolls;
  return (
    <div className="stack">
      <div className="row">
        <select aria-label="Fonte" value={source} onChange={(e) => setSource(e.target.value as LootSource)}>{Object.entries(lootTables).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
        <select aria-label="Habitat" value={biome} onChange={(e) => setBiome(e.target.value)}>{["forest", "coast", "caldera", "observatory", "memorial", "veil", "echo"].map((b) => <option key={b}>{b}</option>)}</select>
      </div>
      <p>Tabela r{table.revision} · {table.rolls} sorteio(s) · {table.drop / 100}% de render algo em cada · valor médio de venda {worth.toFixed(1)} créditos</p>
      <table className="compare">
        <thead><tr><th>Item</th><th>Raridade</th><th>Dentro da raridade</th><th>Por sorteio</th><th>Qtd.</th></tr></thead>
        <tbody>{odds.map((o) => <tr key={o.item}><td>{items[o.item].name}</td><td>{tiers[o.tier].name}</td><td>{(o.within * 100).toFixed(1)}%</td><td>{(o.chance * 100).toFixed(2)}%</td><td>{o.min}–{o.max}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

export function LabPanel({
  labSpecies,
  setLabSpecies,
  labPose,
  setLabPose,
  labDir,
  setLabDir,
  labAngle,
  setLabAngle,
  labZoom,
  setLabZoom,
  track,
  onToggleTrack,
  groundDebug,
  setGroundDebug,
  frozen,
  onToggleFreeze,
  onStepFrame,
  labCount,
  setLabCount,
  metrics,
}: {
  labSpecies: number;
  setLabSpecies: (v: number) => void;
  labPose: string;
  setLabPose: (v: string) => void;
  labDir: number;
  setLabDir: (v: number) => void;
  labAngle: number;
  setLabAngle: (v: number) => void;
  labZoom: number;
  setLabZoom: (v: number) => void;
  track: boolean;
  onToggleTrack: (v: boolean) => void;
  groundDebug: boolean;
  setGroundDebug: (v: boolean) => void;
  frozen: boolean;
  onToggleFreeze: () => void;
  onStepFrame: () => void;
  labCount: number;
  setLabCount: (v: number) => void;
  metrics: string;
}) {
  const [tab, setTab] = useState<"grounding" | "encounters" | "balance" | "loot">(
    "grounding",
  );
  const [biome, setBiome] = useState("forest");
  const [zone, setZone] = useState<EncounterContext["zone"]>("trail");
  const [weather, setWeather] = useState<EncounterContext["weather"]>("clear");
  const [time, setTime] = useState<EncounterContext["time"]>("day");
  const [mode, setMode] = useState<EncounterMode>("expedition");
  const [level, setLevel] = useState(1);
  const [seed, setSeed] = useState(12345);

  const report = useMemo(() => {
    const rngState = { rng: seed >>> 0 };
    const rolls = Array.from({ length: 200 }, () => random(rngState));
    return inspectEncounters({ biome, zone, weather, time, mode, level }, rolls);
  }, [biome, zone, weather, time, mode, level, seed]);

  return (
    <>
      <h2>Laboratório</h2>
      <div className="row" style={{ marginBottom: 12 }}>
        <button
          className={tab === "grounding" ? "selected" : ""}
          onClick={() => setTab("grounding")}
        >
          Apoio e Sprites
        </button>
        <button
          className={tab === "encounters" ? "selected" : ""}
          onClick={() => setTab("encounters")}
        >
          Encounter Inspector
        </button>
        <button
          className={tab === "balance" ? "selected" : ""}
          onClick={() => setTab("balance")}
        >
          Balance Lab
        </button>
        <button className={tab === "loot" ? "selected" : ""} onClick={() => setTab("loot")}>Drops</button>
      </div>

      {tab === "grounding" && (
        <>
          <label>
            Espécie{" "}
            <select
              value={labSpecies}
              onChange={(e) => setLabSpecies(Number(e.target.value))}
            >
              {speciesIds.map((id) => (
                <option key={id} value={id}>
                  {names[id]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Pose{" "}
            <select value={labPose} onChange={(e) => setLabPose(e.target.value)}>
              <option value="idle">Repouso</option>
              <option value="walk">Movimento</option>
              <option value="attack">Ataque</option>
            </select>
          </label>
          <label>
            Direção{" "}
            <input
              type="range"
              min="0"
              max="7"
              value={labDir}
              onChange={(e) => setLabDir(Number(e.target.value))}
            />
            {labDir}
          </label>
          <label>
            Câmera{" "}
            <input
              type="range"
              min="-45"
              max="45"
              value={labAngle}
              onChange={(e) => setLabAngle(Number(e.target.value))}
            />
            {labAngle}°
          </label>
          <label>
            Zoom{" "}
            <input
              type="range"
              min="0.75"
              max="1.75"
              step="0.25"
              value={labZoom}
              onChange={(e) => setLabZoom(Number(e.target.value))}
            />
            {labZoom}×
          </label>
          <label>
            <input
              type="checkbox"
              checked={track}
              onChange={(e) => onToggleTrack(e.target.checked)}
            />{" "}
            Pista de apoio · rampa e degraus
          </label>
          <label>
            <input
              type="checkbox"
              checked={groundDebug}
              onChange={(e) => setGroundDebug(e.target.checked)}
            />{" "}
            Mostrar apoio e colisão
          </label>
          <div className="row">
            <button onClick={onToggleFreeze}>
              {frozen ? "Reproduzir" : "Congelar"}
            </button>
            <button disabled={!frozen} onClick={onStepFrame}>
              Avançar quadro
            </button>
          </div>
          <label>
            Instâncias{" "}
            <input
              type="range"
              min="0"
              max="400"
              step="50"
              value={labCount}
              onChange={(e) => setLabCount(Number(e.target.value))}
            />
            {labCount}
          </label>
          <p>{metrics}</p>
        </>
      )}
      {tab === "encounters" && (
        <div className="stack">
          <div className="row">
            <label style={{ flex: 1 }}>
              Bioma
              <select value={biome} onChange={(e) => setBiome(e.target.value)}>
                <option value="forest">forest</option>
                <option value="coast">coast</option>
                <option value="caldera">caldera</option>
                <option value="observatory">observatory</option>
                <option value="unknown">unknown</option>
              </select>
            </label>
            <label style={{ flex: 1 }}>
              Zona
              <select
                value={zone}
                onChange={(e) =>
                  setZone(e.target.value as EncounterContext["zone"])
                }
              >
                <option value="trail">trail</option>
                <option value="grove">grove</option>
                <option value="shore">shore</option>
              </select>
            </label>
          </div>
          <div className="row">
            <label style={{ flex: 1 }}>
              Clima
              <select
                value={weather}
                onChange={(e) =>
                  setWeather(e.target.value as EncounterContext["weather"])
                }
              >
                <option value="clear">clear</option>
                <option value="rain">rain</option>
              </select>
            </label>
            <label style={{ flex: 1 }}>
              Horário
              <select
                value={time}
                onChange={(e) =>
                  setTime(e.target.value as EncounterContext["time"])
                }
              >
                <option value="day">day</option>
                <option value="night">night</option>
              </select>
            </label>
          </div>
          <div className="row">
            <label style={{ flex: 1 }}>
              Modo
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as EncounterMode)}
              >
                <option value="expedition">expedition</option>
                <option value="survivors">survivors</option>
                <option value="endless">endless</option>
                <option value="training">training</option>
                <option value="bossrush">bossrush</option>
              </select>
            </label>
            <label style={{ flex: 1 }}>
              Seed
              <input
                type="number"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value) || 0)}
              />
            </label>
            <label style={{ flex: 1 }}>
              Nível
              <input
                type="number"
                min={1}
                max={99}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value) || 1)}
              />
            </label>
          </div>
          <p>
            <strong>Permitidos ({report.allowed.length}):</strong>{" "}
            {report.allowed
              .map((e) => `${names[e.species]} (${e.rarity}, peso ${e.weight})`)
              .join(", ") || "Nenhum"}
          </p>
          <p>
            <strong>Histograma (200 seeds):</strong>{" "}
            {Object.entries(report.histogram)
              .map(([sp, count]) => `${names[Number(sp)]}: ${count}`)
              .join(" · ") || "Sem spawns normais"}
          </p>
          <small className="rowText">
            Rejeitados: {report.rejected.length} entradas filtradas pela política
            central.
          </small>
        </div>
      )}
      {tab === "loot" && <LootOdds />}
      {tab === "balance" && (
        <div className="stack">
          <p>
            <strong>Simulador de Balanceamento (vs Arboliva · 930):</strong>
          </p>
          {[906, 909, 912].map((id) => {
            const b = estimateSpeciesBalance(id, 930);
            return (
              <div className="row" key={id}>
                <strong>
                  {names[id]} ({b.archetype})
                </strong>
                <span>
                  {b.moveName}: {b.hitDamage} dano · {b.dps} DPS · TTK{" "}
                  {b.ttkSeconds} s
                </span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
