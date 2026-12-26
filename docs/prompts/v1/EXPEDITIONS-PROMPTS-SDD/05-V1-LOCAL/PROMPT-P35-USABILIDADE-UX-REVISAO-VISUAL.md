# P35 — Auditoria de usabilidade e revisão visual

**Pré-requisitos** · P33,P34,P30

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Identificar e corrigir problemas de experiência com tarefas concretas, utilizando jogo real, screenshots e Playwright. Priorizar aparência de jogo e facilidade de uso.
## Implementação da fase
- Criar plano UX com tarefas de novo jogador: iniciar, selecionar equipe, entender objetivo, mover/atacar/esquivar, escolher upgrade, capturar, extrair, consultar coleção, reiniciar e mudar settings.
- Execute os fluxos automatizados e revise seu comportamento real no browser. Capture imagens dos menus, HUD, level-up, mapas, sprites, impactos, seleção e resultados. Compare com tokens/wireframes e direção visual definida.
- Mapear fricções: cliques extras, ações escondidas, scroll, textos truncados, contraste, telas vazias, loading sem feedback, controles não descobertos, estados redundantes, leitura sob horda e recortes do sprite/câmera.
- Quando houver jogadores reais autorizados e disponíveis, realizar sessões observacionais com tarefas, tempos, erros e comentários; não inventar participantes. Se não houver, faça revisão técnica/heurística claramente identificada, reúna evidências e registre a limitação.
- Classificar severidade, corrigir bugs de UX/visuais, priorizar obstáculos à jogabilidade. Reexecutar cada tarefa problemática e atualizar design/AGENTS/QA.
## Validação e conclusão
- E2E em resoluções alvo, teclado e dispositivo/controle quando disponível, fluxo novo e retorno. Verificar foco, atalhos e acessibilidade, responsividade e interação em partidas densas.
- Registrar antes/depois com screenshots, bugs, correções, decisões e métricas observadas. Não considerar apenas screenshot de tela parada como teste de movimento.
- **Critério de aceite.** sem bloqueios críticos no ciclo principal, problemas importantes tratados, relatório honesto de usabilidade e plano para issues restantes.

## Entrega e continuidade

Registre em `docs/specifications/p35/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
