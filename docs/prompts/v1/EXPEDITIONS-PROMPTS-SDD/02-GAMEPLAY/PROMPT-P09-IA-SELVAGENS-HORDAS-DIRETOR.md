# P09 — IA de selvagens, hordas e primeiro combate completo

**Pré-requisitos** · P06,P07,P08

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Transformar a cena técnica em um primeiro recorte jogável com inimigos variados, pressão e resultado de uma partida de teste.
## Implementação da fase
- Criar estados descansar, patrulhar, investigar, fugir, atacar, perseguir, retornar e derrotado. Configurar parâmetros por perfil, aggro, alcance, linha de visão e comportamento de grupo. Separar neutros, territoriais e hordas.
- Implementar spawn fora de zonas inválidas, entrada justa e navegável, limite por tempo/densidade, regras por habitat ainda simplificadas, cleanup de entidades e diretor de pressão com sinais previsíveis.
- Integrar pathfinding/steering e broadphase, evitar comparações O(n²), escalar frequência de IA por relevância e impedir atravessar obstáculos. Tratar separação, stuck detection e retorno ao habitat sem teleporte injustificado.
- Implementar arena/contrato de teste temporário de 3–5 minutos com condição de vitória, derrota, reinício, inimigos com telegráficos e recompensa temporária; adicionar XP básico e preview de progressão sem substituir sistemas de P14/P22.
- Instrumentar telemetria de dano, vida, composição, spawn, tempo e custo. Criar configurações para densidade, agressividade e duração. Planejar guardião definitivo na P21.
## Validação e conclusão
- Testes de estados IA, spawn válido, pathfinding, vida/derrota, limites de hordas e cleanup. E2E de iniciar, mover, atacar, sobreviver/vencer ou perder e reiniciar.
- Stress de 50/100/200/400 atores e projéteis com frame time, draw calls e simulação. Registrar capacidade sustentada e corrigir gargalos.
- **Critério de aceite.** primeiro playthrough real com combate responsivo, inimigos, resultado e reinício, com screenshots e logs. Não avançar com controle ou combate quebrado.

## Entrega e continuidade

Registre em `docs/specifications/p09/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
