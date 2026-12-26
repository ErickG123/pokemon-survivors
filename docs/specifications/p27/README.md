# P27 — Inventário, Pokédex e gerenciamento de coleção

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P27-INVENTARIO-POKEDEX-COLECAO.md)

## Objetivo

Entregar telas funcionais de coleção e inventário com os dados realmente acumulados em expedições.

## Resultado local

Estado **PARCIAL**. Coleção, treinamento e histórico local.

## Continuidade

Pokédex e inventário completos pendentes.

## Escopo solicitado

- Implementar Pokédex com filtros de espécie/forma/região/tipo, estados vista/capturada/derrotada, descrição disponível, preview, evolução e registros. Mostrar dados ausentes e conteúdo não ativo sem simular disponibilidade.
- Criar coleção/armazenamento de Pokémon com IDs individuais, formas, favoritos, treino, técnicas, atributos e histórico. Selecionar/reservar para equipe respeitando as regras de slots.
- Implementar inventário por categoria, quantidades, descrição, uso permitido, equipar/desquipar, suprimentos, recursos, inventário pendente da run e permanente. Evitar consumo duplicado ou itens inválidos.
- Exibir estado de pesquisas, objetivos e recompensas com origem. Conectar telas ao estado persistível, guardar filtros quando adequado e manter dados de origem/progresso separados.
- Criar UI de volumes maiores com virtualização/paginação quando medição requer, carregamento preguiçoso de retratos e mensagens de ausência/erro.

## Critérios originais

- Unitários de inventário, consumo, equipar, restrições, coleção/formas, filtros e estatísticas.
- E2E captura e extrai, abre Pokédex/inventário, consulta registro, equipa item/compõe equipe, verifica alteração no próximo run. Capturar screenshots de listas vazias/populadas.
- **Critério de aceite.** coleção/inventário baseados em dados reais de partida, navegação clara, créditos e estados corretos, sem ação divergente do core.
