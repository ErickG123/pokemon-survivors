# E02 — Expansão do elenco, evoluções, ataques e formas

**Pré-requisitos** · P37,P02,P13

**Estado** · Expansão opcional, executar somente quando fizer parte do escopo aprovado.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Escalar o catálogo de Pokémon jogáveis e selvagens com revisão de cobertura, identidades e recursos, sem comprometer qualidade.
## Implementação da fase
- Atualizar snapshot PokéAPI via cache e importador, comparar versões e formas, cadeia evolutiva, habilidades, moves e nome/IDs. Criar relatório de cobertura de geração, espécie, forma e animação.
- Avaliar assets autorizados de fontes existentes por recurso; processar atlas e metadados, revisar escala, pivots, direção, retratos e animações no laboratório. Não imitar sprites ausentes nem usar arquivos exclusivos de outro jogo.
- Criar pacotes incrementais de elenco por região/função, com ataques/arquetipos, passivas, evolução e counters próprios de balanceamento. Selecionar espécies aptas, variantes/shinies somente se dados/recursos/regras permitirem.
- Integrar spawn, captura, Pokédex, equipe, evolução e seleção. Atualizar schemas, saves migráveis, créditos e manifests. Rodar stress de atlas/cache e catálogo ampliado.
## Validação e conclusão
- Testar cobertura massiva automaticamente e revisar visualmente amostras e todas as espécies jogáveis habilitadas antes de liberar. Testar captura, evolução e técnicas por família/perfil.
- **Critério de aceite.** Exige expansão com recursos aprovados, compatibilidade de saves/catálogo e ausência de regressões de desempenho ou sprites quebrados. Contagem efetiva e pendências explícitas.

## Entrega e continuidade

Registre em `docs/specifications/e02/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
