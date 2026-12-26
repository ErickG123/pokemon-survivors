# P28 — Centro de pesquisa, treinamento e preparação

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P28-HUB-BASE-CENTRO-DE-PESQUISA.md)

## Objetivo

Construir a base persistente entre expedições, integrando operações de preparação, pesquisa, equipe e progresso.

## Resultado local

Estado **PARCIAL**. Base de preparação com região, equipe e contrato.

## Continuidade

Operações de pesquisa adicionais pendentes.

## Escopo solicitado

- Implementar centro de pesquisa estilizado como hub funcional via menus ilustrados/cena leve, com quadro de contratos, laboratório, treinamento, equipe, estoque, coleção, histórico e saída. Hub 3D explorável somente se viável sem comprometer o escopo.
- Definir ação de pesquisa/desbloqueio, treinamento e evolução permanente, condições de progresso, recompensas e melhoria de base com limites. Economias de créditos e suprimentos adquiridos no jogo; sem monetização.
- Integrar seleção de região, dificuldade, missão, equipe, configuração de suprimentos e confirmação de partida. Exibir bloqueios/requisitos e possibilidade de retorno. Preparar compras com recursos do jogo, validar saldo e transação.
- Criar área Treino ligada ao laboratório/game-core para testar técnicas e builds sem alterar progresso indevidamente. Mostrar informação de diferença entre treinamento e expedição.
- Integrar retorno após resultado: mostrar recompensa consolidada e dados da próxima preparação. Organizar fluxo e reduzir cliques repetitivos.

## Critérios originais

- Testes de pré-requisitos, progresso de base, treino, compra/uso, saldo, desbloqueio e ausência de efeitos persistentes de simulação de treino.
- E2E missão → resultado → base → treinamento ou ajuste de equipe → selecionar novo contrato. Testar falta de recurso e bloqueios; screenshots da base e fluxos.
- **Critério de aceite.** hub útil e integrado ao loop permanente, treinamento funcional, preparação disponível sem quebrar estado ou exigir internet.
