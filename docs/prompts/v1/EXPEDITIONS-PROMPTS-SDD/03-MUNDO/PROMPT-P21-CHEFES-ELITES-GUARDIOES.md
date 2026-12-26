# P21 — Elites, chefes e guardiões

**Pré-requisitos** · P09,P11,P20

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar encontros desafiadores com mecânicas próprias, fases de combate, telegráficos e recompensas, integrados a objetivos.
## Implementação da fase
- Modelar EliteProfile e BossDefinition, fases, transições por HP/tempo/evento, padrões de ataque, janelas de recuperação, posição e condições de arena, invulnerabilidade explicável e recompensas.
- Criar pelo menos um elite e um guardião completo com recursos aptos, usando arquétipos de combate e efeitos originais. Projetar 2–3 padrões legíveis, áreas de perigo, oportunidade de esquiva e phase change. Não reduzir chefe a HP inflado.
- Integrar IA, pathfinding, telegráficos e limitação de efeitos, comportamento de equipe e aliados. Ajustar câmera para criatura de tamanho especial, garantir colisores proporcionais e estado de derrota.
- Gerar arena/POI original no Blender quando útil, com caminho, espaço para esquivas e área de saída. Evitar chefes presos em obstáculo ou atingindo através de sólidos indevidos.
- Registrar dados de tentativa, dano recebido/causado, tempo, padrões e recompensa. Preparar laboratório de chefes e reutilização para Boss Rush futuro.
## Validação e conclusão
- Unitários de phases/ataques, transição única, telegráfico/hitbox, cooldown, derrota, reward e reset. Stress de padrões com equipe/hordas conforme regra.
- E2E enfrenta elite e guardião, passa fases, esquiva de perigo, vence e testa derrota/reinício. Inspecionar screenshots/vídeo do padrão e fase; calibrar tempo de reação.
- **Critério de aceite.** ao menos um guardião com ciclo/ataques diferentes, desafio legível e conclusão de missão/recompensa confiável.

## Entrega e continuidade

Registre em `docs/specifications/p21/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
