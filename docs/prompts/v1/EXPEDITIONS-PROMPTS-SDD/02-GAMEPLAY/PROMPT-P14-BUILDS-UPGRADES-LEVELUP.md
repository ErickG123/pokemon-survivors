# P14 — Builds temporárias, level-up e melhorias

**Pré-requisitos** · P11,P13

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar o sistema roguelite de escolhas durante a expedição, tornando cada run diferente e cada espécie relevante.
## Implementação da fase
- Definir curva XP, nível de run, pool de escolhas por espécie/equipe, pesos e seed, requisitos de movimentos, exclusões, níveis máximos, reroll limitado e tratamento de pool vazio.
- Implementar três escolhas quando disponíveis (técnica nova, upgrade de dano/alcance, defesa, mobilidade, controle ou sinergia). Separar efeitos numéricos de modificadores de comportamento. Evitar builds infinitas e escolhas sem efeito.
- Criar efeitos data-driven e stacking policy; caminhos distintos por arquétipo, VFX e atributos sincronizados. Implementar comparação antes/depois e registros para telemetria e reprodução.
- Criar interface mínima de level-up integrada ao HUD, escolha por teclado/mouse, pausa local com estado explícito, bloqueio de input acidental e aplicação atômica. No futuro coop, a escolha não pausa a sessão.
- Definir métricas de balanceamento (dano por técnica, tempo, sobrevivência, upgrades escolhidos, diversidade) e ferramentas de simulação de builds com fixtures.
## Validação e conclusão
- Testes de XP/nível, oferta determinística, prerequisitos, raridade, cap, reroll, duplicate, pool vazio, efeitos e restauração de save/run.
- E2E sobe níveis, escolhe melhorias, verifica mudança perceptível de ataque e estado de pausa/resume. Simular várias seeds e testar combinações extremas.
- **Critério de aceite.** builds influenciam gameplay visivelmente, escolha clara e sem bugs de acumulação, com registros de balanceamento.

## Entrega e continuidade

Registre em `docs/specifications/p14/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
