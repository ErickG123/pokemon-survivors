import React, { useState, useEffect } from "react";
import type { useOnline } from "./online";
export function OnlinePanel({
  online: o,
  back,
}: {
  online: ReturnType<typeof useOnline>;
  back: () => void;
}) {
  const [name, setName] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [species, setSpecies] = useState(906),
    [pub, setPub] = useState(false),
    [daily, setDaily] = useState(false),
    [ranking, setRanking] = useState("");
  useEffect(() => {
    void o.restore();
  }, []);
  return (
    <section className="panel">
      <div className="eyebrow">REDE DE PESQUISA</div>
      <h2>Cooperação</h2>
      {!o.account ? (
        <>
          <label>
            Nome{" "}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            Senha{" "}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          <div className="stack">
            <button onClick={() => void o.auth(name, password, false)}>
              Entrar
            </button>
            <button onClick={() => void o.auth(name, password, true)}>
              Criar conta
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            {o.account.name} · {o.status}
          </p>
          {o.room ? (
            <>
              <h3>Sala {o.room.code}</h3>
              {o.room.members.map((m) => (
                <p key={m.user}>
                  {
                    (
                      {
                        906: "Sprigatito",
                        909: "Fuecoco",
                        912: "Quaxly",
                      } as Record<number, string>
                    )[m.species]
                  }{" "}
                  · {m.ready ? "Pronto" : "Preparando"} ·{" "}
                  {m.connected ? "Online" : "Ausente"}
                </p>
              ))}
              <div className="stack">
                <button onClick={() => void o.roomAction("ready", true)}>
                  Confirmar prontidão
                </button>
                <button onClick={() => void o.roomAction("ready", false)}>
                  Cancelar prontidão
                </button>
                <button onClick={() => void o.roomAction("start")}>
                  Iniciar sessão
                </button>
                <button onClick={() => void o.roomAction("leave")}>
                  Sair da sala
                </button>
              </div>
            </>
          ) : (
            <>
              <label>
                Inicial{" "}
                <select
                  value={species}
                  onChange={(e) => setSpecies(Number(e.target.value))}
                >
                  <option value={906}>Sprigatito</option>
                  <option value={909}>Fuecoco</option>
                  <option value={912}>Quaxly</option>
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={daily}
                  onChange={(e) => setDaily(e.target.checked)}
                />{" "}
                Desafio diário UTC
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={pub}
                  onChange={(e) => setPub(e.target.checked)}
                />{" "}
                Sala pública
              </label>
              <div className="stack">
                <button onClick={() => void o.create(species, pub, daily)}>
                  Criar sala
                </button>
                <label>
                  Código{" "}
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                  />
                </label>
                <button onClick={() => void o.join(code, species)}>
                  Entrar por código
                </button>
                <button onClick={() => void o.refresh()}>
                  Listar salas públicas
                </button>
                {o.rooms.map((r) => (
                  <button
                    key={r.code}
                    onClick={() => void o.join(r.code, species)}
                  >
                    {r.code} · {r.members.length}/4
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="stack">
            <button onClick={() => void o.optIn(true)}>
              Permitir nome no ranking
            </button>
            <button onClick={() => void o.optIn(false)}>
              Ocultar do ranking
            </button>
            <button
              onClick={() =>
                void o
                  .ranking(daily)
                  .then((r) =>
                    setRanking(
                      r.entries
                        .map(
                          (v: { name: string; score: number }) =>
                            v.name + " · " + v.score,
                        )
                        .join(" | ") || "Sem resultados",
                    ),
                  )
              }
            >
              Consultar ranking
            </button>
            {ranking && <p>{ranking}</p>}
          </div>
          <button onClick={() => void o.logout()}>Sair da conta</button>
        </>
      )}
      {o.error && <p role="alert">{o.error}</p>}
      <nav>
        <button onClick={back}>← Voltar</button>
      </nav>
    </section>
  );
}
