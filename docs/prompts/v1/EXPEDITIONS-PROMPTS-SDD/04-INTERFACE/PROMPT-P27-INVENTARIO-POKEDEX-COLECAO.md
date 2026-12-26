# P27 — Inventário, Pokédex e gerenciamento de coleção

**Pré-requisitos** · P25,P12,P13

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Entregar telas funcionais de coleção e inventário com os dados realmente acumulados em expedições.
## Implementação da fase
- Implementar Pokédex com filtros de espécie/forma/região/tipo, estados vista/capturada/derrotada, descrição disponível, preview, evolução e registros. Mostrar dados ausentes e conteúdo não ativo sem simular disponibilidade.
- Criar coleção/armazenamento de Pokémon com IDs individuais, formas, favoritos, treino, técnicas, atributos e histórico. Selecionar/reservar para equipe respeitando as regras de slots.
- Implementar inventário por categoria, quantidades, descrição, uso permitido, equipar/desquipar, suprimentos, recursos, inventário pendente da run e permanente. Evitar consumo duplicado ou itens inválidos.
- Exibir estado de pesquisas, objetivos e recompensas com origem. Conectar telas ao estado persistível, guardar filtros quando adequado e manter dados de origem/progresso separados.
- Criar UI de volumes maiores com virtualização/paginação quando medição requer, carregamento preguiçoso de retratos e mensagens de ausência/erro.
## Validação e conclusão
- Unitários de inventário, consumo, equipar, restrições, coleção/formas, filtros e estatísticas.
- E2E captura e extrai, abre Pokédex/inventário, consulta registro, equipa item/compõe equipe, verifica alteração no próximo run. Capturar screenshots de listas vazias/populadas.
- **Critério de aceite.** coleção/inventário baseados em dados reais de partida, navegação clara, créditos e estados corretos, sem ação divergente do core.

## Entrega e continuidade

Registre em `docs/specifications/p27/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
