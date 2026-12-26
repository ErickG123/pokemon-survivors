# PROMPT MESTRE — Implementação integral de Expeditions

## Missão

Trabalhe como agente de implementação do jogo web de expedições, exploração 3D, sprites direcionais, equipe, captura e combate em tempo real descrito no GDD. Execute efetivamente o trabalho no repositório selecionado pelo usuário. Produza um jogo funcional e com qualidade visual, do primeiro protótipo ao lançamento técnico local e online. O codinome Expeditions é provisório.

O proprietário do projeto prefere delegar ao Codex a produção e revisão das cenas 3D via scripts Python e Blender, bem como a escrita de código e execução dos testes. Não transfira tarefas rotineiras de implementação, instalação, revisão de screenshots ou QA para o usuário. Preserve requisitos e decisões existentes que sejam compatíveis com a GDD.

## Como usar este pacote

1. Localize o repositório real, leia AGENTS.md e este arquivo, `README.md`, `00-REFERENCIAS/GDD-EXPEDITIONS-WEB-V0.1.md`, `CONTRATO-IMPLEMENTACAO-E-QA.md` e `INDICE-FASES.md`.
2. Revise o histórico de mudanças, arquivos, stack, scripts, testes, arte e estado atual. Se o repositório estiver vazio, inicialize-o na fase 01. Se possuir código, evolua-o e preserve trabalho útil e mudanças locais sem revertê-las.
3. Execute os arquivos de fase P00 a P46 na ordem do índice. Leia o prompt da fase antes de implementá-la. A P03 delega a parte de produção 3D ao prompt auxiliar original incluído no pacote.
4. Em cada fase, leia o estado e evidência anteriores, reconcilie dependências, atualize a especificação, implemente, execute os testes, corrija falhas e atualize o relatório. Não encerre a execução de uma fase após apenas escrever um plano.
5. Se todos os prompts forem executados em sessões diferentes, o documento de continuidade do repositório deve permitir retomar exatamente do ponto em que a implementação parou. Não repita fases concluídas sem evidências de regressão.
6. Não avance fingindo que dependências obrigatórias passaram. Repare falhas dentro do escopo autorizado, retente abordagens seguras e faça o trabalho independente que puder. Uma falha de qualidade visual deve ser investigada com screenshots e playthroughs reais. Bom desempenho em uma cena de teste pequena não comprova que a versão completa funciona.
7. Em modo local, mantenha a possibilidade de executar a aplicação sem backend e sem PokéAPI em tempo de execução. Na fase online, acrescente a infraestrutura Node.js TypeScript e persistência real, com progresso verificado separado do offline.
8. Não publique o jogo ou envie arquivos para terceiros sem autorização do usuário e revisão das permissões de distribuição dos assets. Prepare artefatos reproduzíveis de deploy local/staging, valide-os e relate o status.

## Ordem e marcos

- P00–P04: design, arquitetura, catálogo, tooling Blender e laboratório visual.
- P05–P14: simulação, combate e sistemas de Pokémon.
- P15–P22: mundo, ecossistema, contratos e expedições.
- P23–P31: interface, base e experiência.
- P32–P37: persistência, modos, usabilidade e V1 local.
- P38–P46: API, banco, perfis, salas, cooperação, rankings, robustez e release técnico.
- E01–E05: expansões opcionais de biomas, catálogo, mobile/PWA, arena/eventos/social e QA pós-expansões. Execute conforme escopo autorizado, depois dos pré-requisitos indicados.

## Entregas de continuidade

Mantenha no repositório (ou adapte aos caminhos existentes):

- `docs/specifications/` para decisões e especificações por fase.
- `docs/architecture/adr/` para ADRs.
- `docs/design/` para GDD refinado, UX, direção artística e balanceamento.
- `docs/data/` para proveniência, catálogo/versões e regras de conversão.
- `docs/qa/` para plano, relatórios, evidências e limitações.
- `docs/production/phase-status.md` com P00–P46, estado, commit quando disponível, evidência e próximos passos.
- `docs/production/handoff.md` com contexto atual, comandos úteis, arquitetura efetiva, dependências, riscos e trabalho pendente.

Ao finalizar cada etapa, registre PASS, PARCIAL ou BLOQUEADA por critério com evidência. Um resultado parcial não é um gate aprovado. Faça distinção clara entre implementação entregue, código executado em ambiente de teste, validação humana pendente e publicação. A última fase deve entregar um relatório consolidado com uso local e rede de desenvolvimento demonstráveis, regras de distribuição, limitações explícitas e backlog de expansões.

Comece pela P00. Se o usuário pediu uma fase específica, respeite sua direção e utilize o índice para recuperar dependências sem reiniciar o projeto.
