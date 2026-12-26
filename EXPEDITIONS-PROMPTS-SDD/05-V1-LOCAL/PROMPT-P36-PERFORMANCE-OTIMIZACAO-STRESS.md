# P36 — Otimização, stress e estabilidade web

**Pré-requisitos** · P35

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Medir e melhorar os limites de simulação e renderização em condições reais, preservando gameplay e qualidade visual.
## Implementação da fase
- Estabelecer cenário de benchmark fixo, specs do ambiente, resolução/preset/browser/versão e seed. Capturar baseline de frame time p50/p95, tick, FPS, long frames, draw calls, memória quando exposta, carga/rede e entidades.
- Testar 50/100/200/400 atores, projéteis e VFX simultâneos em degraus, comparar cena vazia, gameplay, UI e combates grandes. Identificar CPU/GPU e gargalos por profiling, sem extrapolar tecnologia virtual para hardware real.
- Otimizar caminhos quentes reais: spatial hashing, atualização IA escalonada, pooling, batching/instancing, atlas, LOD/culling, shaders e qualidade. Não remover sinais de perigo, atributos, dano ou comportamento funcional para mascarar desempenho.
- Revisar carregamento lazy por região/espécie, caches, tamanho de GLB/textura, liberação da cena, listeners e vazamento em sessões repetidas. Lidar com resize, aba inativa e perda de contexto gráfico de maneira previsível.
- Teste WebGL2 base e WebGPU opcional se efetivamente suportado e compare regressões. Ajustar presets, limitar efeitos cosméticos e documentar limites suportados.
## Validação e conclusão
- Executar baseline e depois das otimizações no mesmo ambiente, registrar comparação com unidades e metodologia. Stress prolongado (30 min quando possível), múltiplas partidas e mapa/telas.
- Verificar regressões de combate, HP, cooldowns, hitboxes, mundo, sprites, HUD e controlabilidade com E2E. Registrar gargalos não resolvidos e orçamento real por preset.
- **Critério de aceite.** estabilidade medida, alvo de 60 FPS no hardware referência avaliado (sem inventar resultado), limites de densidade explícitos, sem regressões críticas.

## Entrega e continuidade

Registre em `docs/specifications/p36/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
