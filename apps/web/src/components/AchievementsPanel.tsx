import React, { useState } from "react";
import { achievementsCatalog, type AchievementDefinition } from "../../../../packages/game-content/src/achievements";
import { metricOf, type Progress } from "../../../../packages/contracts/src/index";
import { rewardText } from "../ui-text";
import { Icon } from "./Icon";
import { ItemIcon } from "./ItemIcon";
import { ActionButton, type Act } from "./Preparation";

const categories = [...new Set(achievementsCatalog.map((a) => a.category))];
export const claimable = (p: Progress) => achievementsCatalog.filter((a) => p.achievements.includes(a.id) && !p.claimed.includes(a.id));

export function AchievementsPanel({ p, act }: { p: Progress; act: Act }) {
  const [category, setCategory] = useState<AchievementDefinition["category"] | "">("");
  const state = (a: AchievementDefinition) => (p.claimed.includes(a.id) ? 2 : p.achievements.includes(a.id) ? 0 : 1),
    list = achievementsCatalog.filter((a) => (!category || a.category === category) && (!a.secret || p.achievements.includes(a.id))).sort((a, b) => state(a) - state(b));
  const hidden = achievementsCatalog.filter((a) => a.secret && !p.achievements.includes(a.id)).length;
  return (
    <>
      <div className="pillRow" role="group" aria-label="Categorias de conquista">
        <button type="button" aria-pressed={!category} className={category ? "" : "selected"} onClick={() => setCategory("")}>Todas · {p.achievements.length}/{achievementsCatalog.length}</button>
        {categories.map((c) => <button key={c} type="button" aria-pressed={c === category} className={c === category ? "selected" : ""} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <div className="medals">
        {list.map((a) => {
          const now = Math.min(a.target, metricOf(p, a.metric)),
            s = state(a),
            reward = Object.keys(a.reward.items || {})[0];
          return (
            <article key={a.id} className={"medal " + ["ready", "open", "done"][s]} aria-label={a.title}>
              {reward ? <ItemIcon id={reward} size={46} /> : <span className="itemIcon plain"><Icon name={a.reward.research ? "book" : "coin"} size={26} /></span>}
              <div>
                <strong>{a.title}</strong>
                <small>{a.description}</small>
                <div className="bar" role="meter" aria-label={`Progresso: ${a.title}`} aria-valuenow={now} aria-valuemin={0} aria-valuemax={a.target}><i style={{ width: (now / a.target) * 100 + "%" }} /></div>
                <small>{now} de {a.target} · {rewardText(a.reward)}</small>
              </div>
              {s === 0 ? <ActionButton p={p} act={act} className="primary" a={{ type: "claim", achievement: a.id }}>Resgatar</ActionButton> : s === 2 ? <span className="done"><Icon name="check" size={18} /> Resgatada</span> : null}
            </article>
          );
        })}
      </div>
      {hidden > 0 && !category && <p className="fine">Há {hidden === 1 ? "uma conquista secreta" : `${hidden} conquistas secretas`} fora desta lista.</p>}
    </>
  );
}
