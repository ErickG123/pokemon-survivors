import React from "react";
import { auditCampaign, defaults, type Profile, type Settings } from "../../../../packages/contracts/src/index";
import { actionNames, keyLabel } from "../ui-text";

export function SettingsPanel({ profile, updateProfile, setError, onExport, onImport }: {
  profile: Profile; updateProfile: (p: Profile) => void; setError: (v: string) => void; onExport: () => void; onImport: (f?: File) => void;
}) {
  const s = profile.settings;
  const set = (v: Partial<Settings>) => updateProfile({ ...profile, settings: { ...s, ...v } });
  const unproven = auditCampaign(profile);
  const toggle = (key: "autoAttack" | "autoEvolve" | "reducedMotion" | "highContrast", label: string, hint: string) => (
    <label className="switchRow">
      <input type="checkbox" aria-label={label} checked={s[key]} onChange={(e) => set({ [key]: e.target.checked })} />
      <span><b>{label}</b><small>{hint}</small></span>
    </label>
  );
  return (
    <>
      <h2>Configurações</h2>
      <div className="settingsGrid">
        <div>
          <h3>Jogo</h3>
          {toggle("autoAttack", "Ataque automático", "O líder golpeia sozinho o alvo mais próximo")}
          {toggle("autoEvolve", "Evoluir sozinho em campo", "Desligado, você decide a hora. Com mais de um caminho, a escolha é sempre sua")}
          <h3>Imagem</h3>
          <div className="pillRow" role="group" aria-label="Qualidade gráfica">
            {([["low", "Leve"], ["medium", "Média"], ["high", "Alta"]] as const).map(([q, label]) => (
              <button key={q} type="button" aria-pressed={s.quality === q} className={s.quality === q ? "selected" : ""} onClick={() => set({ quality: q })}>{label}</button>
            ))}
          </div>
          <p className="fine">Leve reduz resolução e enfeites. Sinais de perigo continuam em todas.</p>
          {toggle("reducedMotion", "Reduzir movimento", "Sem tremor, vento, chuva nem flutuação")}
          {toggle("highContrast", "Contraste alto", "Placas opacas e contornos mais fortes")}
          <label className="rangeRow">Escala da interface <span className="readout">{Math.round(s.uiScale * 100)}%</span>
            <input type="range" min=".8" max="1.3" step=".1" value={s.uiScale} onChange={(e) => set({ uiScale: Number(e.target.value) })} />
          </label>
          <h3>Som</h3>
          <label className="rangeRow">Volume dos efeitos <span className="readout">{Math.round(s.volume * 100)}%</span>
            <input type="range" min="0" max="1" step=".1" value={s.volume} onChange={(e) => set({ volume: Number(e.target.value) })} />
          </label>
          <label className="rangeRow">Volume da ambientação <span className="readout">{Math.round(s.ambience * 100)}%</span>
            <input type="range" min="0" max="1" step=".1" value={s.ambience} onChange={(e) => set({ ambience: Number(e.target.value) })} />
          </label>
          <p className="fine">Controle no padrão do navegador: direcional anda, A esquiva, B interage, X ataca, Y usa a técnica, LT captura, LB e RB trocam, Select evolui, Start pausa.</p>
        </div>
        <div>
          <h3>Teclas</h3>
          <p className="fine">Selecione uma tecla e pressione a nova.</p>
          <div className="keyList">
            {Object.entries(s.bindings).map(([action, key]) => (
              <div key={action}>
                <span>{actionNames[action] || action}</span>
                <button
                  type="button"
                  className="keycap"
                  aria-description={actionNames[action]}
                  onKeyDown={(e) => {
                    if (e.code === "Tab" || e.code === "Escape") return;
                    e.preventDefault();
                    if (!/^(Key[A-Z]|Digit[0-9]|Space|Arrow(Up|Down|Left|Right))$/.test(e.code)) return setError("Tecla não disponível");
                    if (Object.values(s.bindings).includes(e.code) && key !== e.code) return setError("Tecla já utilizada");
                    set({ bindings: { ...s.bindings, [action]: e.code } });
                  }}
                >
                  {keyLabel(key)}
                </button>
              </div>
            ))}
          </div>
          <h3>Dados</h3>
          {unproven.length > 0 && (
            <p className="fine">Sem extração compatível no histórico: {unproven.join("; ")}. Uma versão anterior podia liberar capítulos fora da missão. Seu progresso foi mantido.</p>
          )}
          <div className="stack">
            <button onClick={() => updateProfile({ ...profile, settings: { ...defaults, bindings: { ...defaults.bindings } } })}>Restaurar opções</button>
            <button onClick={onExport}>Exportar save</button>
            <label className="filePick">Importar save <input type="file" accept="application/json" onChange={(e) => onImport(e.target.files?.[0])} /></label>
          </div>
        </div>
      </div>
    </>
  );
}
