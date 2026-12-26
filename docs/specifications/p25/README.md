# P25 — Seleção de Pokémon e equipes

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P25-SELECAO-POKEMON-EQUIPES.md)

## Objetivo

Transformar o roster numa tela de seleção rica e utilizável, com preview animado e escolha de equipes/roles antes da expedição.

## Resultado local

Estado **PARCIAL**. Equipe, retratos animados, tipos e técnica.

## Continuidade

Busca e comparação avançada pendentes.

## Escopo solicitado

- Exibir elenco disponível e coleção, forma/tipo, atributos de jogo e canônicos rotulados, habilidade, técnicas, função e evolução. Separar capturados, desbloqueados, indisponíveis e requisitos.
- Implementar preview animado no cenário/viewport dedicado, direção e escala consistentes, troca rápida e cache de atlas. Tratar recurso indisponível com feedback, nunca permitir seleção inválida.
- Selecionar até três slots, reorganizar/remover, validar duplicatas e regras, comparar membros e técnicas, mostrar composição de papéis e alterações de equipe. Presets e equipe padrão conforme progresso.
- Filtros e busca por espécie, tipo, forma, disponibilidade, favoritos e nome localizado. Navegação por teclado/controle; estado salvo via contrato do perfil.
- Integrar diretamente com escolha de contrato, requisitos e dados de P10, P12/P13; começar partida com equipe escolhida e parâmetros certos.

## Critérios originais

- Unitários de roster/filter/slots, restrições, disponibilidade, presets e validação de equipe.
- Playwright seleciona, compara e reorganiza time, inspeciona preview, tenta selecionar bloqueado, começa expedição e verifica espécies/forma/estado corretos no core.
- **Critério de aceite.** seleção é simples e visualmente coerente, informações compreensíveis, nenhuma entidade errada carregada ou bloqueio inconsistente.
