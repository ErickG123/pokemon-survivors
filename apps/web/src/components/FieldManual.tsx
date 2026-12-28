import React, { useMemo, useState } from "react";
import credits from "../../../../packages/game-content/data/credits.json";
import { lessons } from "../../../../packages/game-content/src/lessons";
import {
  searchManual,
  type ManualCategory,
} from "../../../../packages/game-content/src/manual";
import {
  completeLesson,
  type Profile,
} from "../../../../packages/contracts/src/index";

export function FieldManual({
  profile,
  updateProfile,
}: {
  profile: Profile;
  updateProfile: (p: Profile) => void;
}) {
  const [tab, setTab] = useState<"manual" | "lessons" | "credits">("manual");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ManualCategory | undefined>(
    undefined,
  );

  const results = useMemo(
    () => searchManual(query, profile.campaignFlags, category),
    [query, profile.campaignFlags, category],
  );

  return (
    <>
      <h2>Manual de campo</h2>
      <div className="pillRow" style={{ marginBottom: 12 }}>
        <button
          className={tab === "manual" ? "selected" : ""}
          onClick={() => setTab("manual")}
        >
          Manual
        </button>
        <button
          className={tab === "lessons" ? "selected" : ""}
          onClick={() => setTab("lessons")}
        >
          Lições ({profile.lessonsCompleted.length}/12)
        </button>
        <button
          className={tab === "credits" ? "selected" : ""}
          onClick={() => setTab("credits")}
        >
          Créditos
        </button>
      </div>

      {tab === "manual" && (
        <div className="stack">
          <input
            type="search"
            placeholder="Buscar no manual (ex.: captura, esquiva, extração)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Buscar no manual"
          />
          <div className="pillRow">
            {(
              [
                [undefined, "Tudo"],
                ["primeiros-passos", "Início"],
                ["combate", "Combate"],
                ["colecao", "Coleção"],
                ["mundo", "Mundo"],
                ["servicos", "Serviços"],
                ["controles", "Controles"],
              ] as [ManualCategory | undefined, string][]
            ).map(([cat, label]) => (
              <button
                key={label}
                className={category === cat ? "selected" : ""}
                onClick={() => setCategory(cat)}
              >
                {label}
              </button>
            ))}
          </div>
          {results.length === 0 ? (
            <p>Nenhum tópico encontrado para “{query}”.</p>
          ) : (
            results.map((page) => (
              <article key={page.id} className="manualCard">
                <strong>{page.title}</strong>
                <p>{page.summary}</p>
                {page.sections.map((s) => (
                  <div key={s.heading} style={{ marginTop: 6 }}>
                    <b>{s.heading}: </b>
                    {s.body}
                  </div>
                ))}
              </article>
            ))
          )}
        </div>
      )}

      {tab === "lessons" && (
        <div className="stack">
          <p>As lições de campo se completam sozinhas quando você faz a ação em uma expedição.</p>
          {profile.tutorial && <button onClick={() => updateProfile({ ...profile, tutorial: false })}>Mostrar as dicas de novo na próxima expedição</button>}
          {lessons.map((l) => {
            const done = profile.lessonsCompleted.includes(l.id);
            return (
              <div className="row" key={l.id}>
                <div>
                  <strong>
                    {l.order}. {l.title} {done ? "✓" : ""}
                  </strong>
                  <div className="rowText">
                    {l.hint}
                  </div>
                </div>
                <button
                  disabled={done}
                  onClick={() => updateProfile(completeLesson(profile, l.id))}
                >
                  {done ? "Concluída" : "Marcar revisão"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "credits" && (
        <div className="stack">
          <p>
            Protótipo experimental não oficial, para estudo não comercial. Dados
            de referência da PokéAPI.
          </p>
          <p>
            Sprites e retratos: comunidade do <a href={credits.source}>SpriteCollab</a>, na revisão indicada no link. Cada autor e o número de espécies em que trabalhou:
          </p>
          <p>{Object.entries(credits.authors as Record<string, number[]>).map(([name, ids]) => `${name} (${ids.length})`).join(" · ")}</p>
          <p>
            Contribuições sob termos do PMDCollab (crédito e uso sem fins lucrativos) ou{" "}
            <a href="https://creativecommons.org/licenses/by-nc/4.0/">
              CC BY-NC 4.0
            </a>
            . Direitos subjacentes de Pokémon reservados.
          </p>
        </div>
      )}
    </>
  );
}
