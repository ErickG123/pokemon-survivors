# P26 — HUD, interação, level-up e pausa

**Pré-requisitos** · P23,P22,P25

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Concluir interface dentro das partidas, reduzindo distrações e tornando objetivos, equipe, técnicas, status e interação legíveis em combate.
## Implementação da fase
- Criar HUD com HP/estado dos membros, seleção ativa, XP, técnicas/cooldowns/custos, esquiva, alvo/status, mini-mapa, objetivo, pressão, interação e itens essenciais. Mostrar detalhes extras sob demanda.
- Integrar dados/eventos do core sem re-render por tick inteiro. Animar transições com feedback e duração limitada; manter leitura de telegráficos e ocultar cosméticos excessivos.
- Consolidar level-up de P14 (escolhas, descrição antes/depois, reroll, pausa local, navegação e foco), troca de equipe e captura com feedback/cancelamento.
- Implementar menu de pausa (retomar, detalhes de build, configurações rápidas, abandonar com consequências explícitas) e tela de mensagens/contexto. No online, preparar comportamento sem pausar servidor.
- Adicionar redução de flashes, tremor, números de dano, escalas UI, pistas de acessibilidade por forma/texto além de cor. Testar legibilidade de perigo em múltiplas resoluções.
## Validação e conclusão
- Testes de seletores, estados expostos, cooldowns, modal, input acidental, pausa, status sem imagem, escolha de upgrade e botão voltar.
- E2E em combate com equipe, captura, level-up, mapa, pausa, retirada e mudança de resolução. Screenshots em alta densidade e modos assistivos; mensurar renderizações/UI.
- **Critério de aceite.** HUD acompanha eventos corretos do gameplay, é legível sob pressão, não bloqueia ações indevidamente e não causa queda desnecessária de performance.

## Entrega e continuidade

Registre em `docs/specifications/p26/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
