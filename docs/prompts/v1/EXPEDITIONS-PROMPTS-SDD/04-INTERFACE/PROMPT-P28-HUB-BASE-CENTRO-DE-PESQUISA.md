# P28 — Centro de pesquisa, treinamento e preparação

**Pré-requisitos** · P27,P24,P20

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Construir a base persistente entre expedições, integrando operações de preparação, pesquisa, equipe e progresso.
## Implementação da fase
- Implementar centro de pesquisa estilizado como hub funcional via menus ilustrados/cena leve, com quadro de contratos, laboratório, treinamento, equipe, estoque, coleção, histórico e saída. Hub 3D explorável somente se viável sem comprometer o escopo.
- Definir ação de pesquisa/desbloqueio, treinamento e evolução permanente, condições de progresso, recompensas e melhoria de base com limites. Economias de créditos e suprimentos adquiridos no jogo; sem monetização.
- Integrar seleção de região, dificuldade, missão, equipe, configuração de suprimentos e confirmação de partida. Exibir bloqueios/requisitos e possibilidade de retorno. Preparar compras com recursos do jogo, validar saldo e transação.
- Criar área Treino ligada ao laboratório/game-core para testar técnicas e builds sem alterar progresso indevidamente. Mostrar informação de diferença entre treinamento e expedição.
- Integrar retorno após resultado: mostrar recompensa consolidada e dados da próxima preparação. Organizar fluxo e reduzir cliques repetitivos.
## Validação e conclusão
- Testes de pré-requisitos, progresso de base, treino, compra/uso, saldo, desbloqueio e ausência de efeitos persistentes de simulação de treino.
- E2E missão → resultado → base → treinamento ou ajuste de equipe → selecionar novo contrato. Testar falta de recurso e bloqueios; screenshots da base e fluxos.
- **Critério de aceite.** hub útil e integrado ao loop permanente, treinamento funcional, preparação disponível sem quebrar estado ou exigir internet.

## Entrega e continuidade

Registre em `docs/specifications/p28/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
