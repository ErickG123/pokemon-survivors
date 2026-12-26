# P25 — Seleção de Pokémon e equipes

**Pré-requisitos** · P24,P10,P13

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Transformar o roster numa tela de seleção rica e utilizável, com preview animado e escolha de equipes/roles antes da expedição.
## Implementação da fase
- Exibir elenco disponível e coleção, forma/tipo, atributos de jogo e canônicos rotulados, habilidade, técnicas, função e evolução. Separar capturados, desbloqueados, indisponíveis e requisitos.
- Implementar preview animado no cenário/viewport dedicado, direção e escala consistentes, troca rápida e cache de atlas. Tratar recurso indisponível com feedback, nunca permitir seleção inválida.
- Selecionar até três slots, reorganizar/remover, validar duplicatas e regras, comparar membros e técnicas, mostrar composição de papéis e alterações de equipe. Presets e equipe padrão conforme progresso.
- Filtros e busca por espécie, tipo, forma, disponibilidade, favoritos e nome localizado. Navegação por teclado/controle; estado salvo via contrato do perfil.
- Integrar diretamente com escolha de contrato, requisitos e dados de P10, P12/P13; começar partida com equipe escolhida e parâmetros certos.
## Validação e conclusão
- Unitários de roster/filter/slots, restrições, disponibilidade, presets e validação de equipe.
- Playwright seleciona, compara e reorganiza time, inspeciona preview, tenta selecionar bloqueado, começa expedição e verifica espécies/forma/estado corretos no core.
- **Critério de aceite.** seleção é simples e visualmente coerente, informações compreensíveis, nenhuma entidade errada carregada ou bloqueio inconsistente.

## Entrega e continuidade

Registre em `docs/specifications/p25/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
