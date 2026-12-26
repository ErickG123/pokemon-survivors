# P08 — VFX, partículas, animações e feedback de combate

**Pré-requisitos** · P07,P04

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Dar peso e leitura aos ataques e microinterações do jogo, sincronizando animação, telegráfico, projétil e efeito de impacto com o core.
## Implementação da fase
- Criar máquina de estados de apresentação: idle, walk/run, windup, cast, recovery, hit, dodge, faint, evolve, com animações disponíveis verificadas. Converter direção de mira/movimento para orientação relativa à câmera, sem deformar sprite nem impor clips incompatíveis.
- Criar biblioteca original de VFX por arquétipo: muzzle/cast, feixe, trilha, projétil, área, arco elétrico, fogo, água, gelo, planta, sombra, terra e golpes físicos. Reutilizar texturas autorizadas, shaders/materiais e partículas com pooling e limite de orçamento.
- Vincular VFX a eventos e timestamps da simulação. Telegraph inimigo com geometria correspondente à hitbox, confirmação antes de acerto, impacto, feedback de status, hit flash, números opcionais, micro hit-stop e câmera configuráveis.
- Implementar prioridades de render, partículas GPU quando compatíveis, presets e degradação cosmética. Telegráficos permanecem legíveis em hordas. Trate redução de flash/tremor, números e acessibilidade cromática.
- Preparar interface de áudio de eventos com sons originais ou autorizados, controle de volume e mute, sem incorporar música/efeitos protegidos sem autorização. Música futura deve ser original ou fornecida/licenciada pelo usuário.
## Validação e conclusão
- Verificar frame a frame preparação, dano, recuperação e duração com timestamps. Testar que reduzir qualidade cosmética não altera dano, hitbox ou movimentos. Inspecionar 3 ataques completos e combinação visual simultânea.
- Rodar E2E em navegador e stress de projéteis/partículas, comparar presets, capturar vídeo/frames quando disponível. Corrigir VFX invisível, clipping e efeitos excessivamente ofuscantes.
- **Critério de aceite.** feedback visual claro para técnicas ativas do piloto, dano sincronizado, performance medida e opções de acessibilidade funcionais.

## Entrega e continuidade

Registre em `docs/specifications/p08/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
