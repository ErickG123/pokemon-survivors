# P17 — Clima, iluminação e ciclo de dia/noite

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P17-CLIMA-CICLO-DIA-NOITE.md)

## Objetivo

Introduzir mudanças ambientais legíveis que alterem o contexto de exploração e encontros sem comprometer controle e performance.

## Resultado local

Estado **PARCIAL**. Ambiente e ciclo influenciam encontros e iluminação.

## Continuidade

Clima visual completo e transições pendentes.

## Escopo solicitado

- Definir relógio de run e estados de período (dia/noite, transições) e ClimateState por região. Escolher duração e intensidade configuráveis. Seed e registro dos eventos relevantes para replay.
- Implementar iluminação, atmosfera, chuva/neblina leves e efeitos de vento/vegetação por materiais/shaders, com presets gráficos e redução visual. Água anima por shader, sem variar altura da superfície lógica ou collider.
- Integrar regras de habitat, disponibilidade de espécies e eventos conforme hora/clima. Mudanças traduzem-se em efeitos de gameplay limitados registrados em tabelas, com feedback no HUD ou mapa.
- Criar condições de exposição e zonas de refúgio somente se fizerem parte do contrato, sem punir o jogador de forma obscura. Garantir sinalização de perigos e visibilidade de telegráficos à noite.
- Preparar controles do laboratório para forçar estado ambiental e acelerar tempo em teste. Respeitar pausa, seed e sincronização futura do servidor.

## Critérios originais

- Sistema de testes de timeline, transição, mudança de clima, tabela por bioma e pausa/resume. Verificar regra de spawn dependente de clima e estado serializável.
- Playwright alterna dia/noite e chuva em sessão real, verifica iluminação, leitura de HUD/sprites, água e estabilidade do FPS. Capturar screenshots antes/depois, checar flashes excessivos e contraste.
- **Critério de aceite.** ambiente muda de forma coerente, afetando encontros e exploração, compatível com performance, acessibilidade e colisões estáveis.
