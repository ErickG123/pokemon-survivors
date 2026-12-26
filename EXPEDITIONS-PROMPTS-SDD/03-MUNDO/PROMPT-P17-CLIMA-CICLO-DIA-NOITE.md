# P17 — Clima, iluminação e ciclo de dia/noite

**Pré-requisitos** · P16

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Introduzir mudanças ambientais legíveis que alterem o contexto de exploração e encontros sem comprometer controle e performance.
## Implementação da fase
- Definir relógio de run e estados de período (dia/noite, transições) e ClimateState por região. Escolher duração e intensidade configuráveis. Seed e registro dos eventos relevantes para replay.
- Implementar iluminação, atmosfera, chuva/neblina leves e efeitos de vento/vegetação por materiais/shaders, com presets gráficos e redução visual. Água anima por shader, sem variar altura da superfície lógica ou collider.
- Integrar regras de habitat, disponibilidade de espécies e eventos conforme hora/clima. Mudanças traduzem-se em efeitos de gameplay limitados registrados em tabelas, com feedback no HUD ou mapa.
- Criar condições de exposição e zonas de refúgio somente se fizerem parte do contrato, sem punir o jogador de forma obscura. Garantir sinalização de perigos e visibilidade de telegráficos à noite.
- Preparar controles do laboratório para forçar estado ambiental e acelerar tempo em teste. Respeitar pausa, seed e sincronização futura do servidor.
## Validação e conclusão
- Sistema de testes de timeline, transição, mudança de clima, tabela por bioma e pausa/resume. Verificar regra de spawn dependente de clima e estado serializável.
- Playwright alterna dia/noite e chuva em sessão real, verifica iluminação, leitura de HUD/sprites, água e estabilidade do FPS. Capturar screenshots antes/depois, checar flashes excessivos e contraste.
- **Critério de aceite.** ambiente muda de forma coerente, afetando encontros e exploração, compatível com performance, acessibilidade e colisões estáveis.

## Entrega e continuidade

Registre em `docs/specifications/p17/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
