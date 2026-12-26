# FIELD ATLAS / EXPEDITIONS — Pacote SDD de evolução V2–V5

**Data:** 26/12/2026  
**Continuação:** P00–P46 do pacote V1, sem reinício de projeto.  
**Conteúdo:** 45 prompts de fases (P47–P89 e subfases obrigatórias P54A/P64A), contratos, referências, modelos e índice.

Este arquivo contém orientações para implementação futura. Não é uma versão executável do jogo. O relato do usuário sobre a V1 e os screenshots de interface fundamentam os requisitos; o repositório Windows efetivo não foi aberto por este pacote. P47 deve verificar o código e as evidências; P48 fecha ou explicita lacunas de soak com quatro clientes, GPU física e revisão visual. A certificação V1/V2/V3 não pode ser presumida.

## Início rápido no Codex
Extraia esta pasta em docs/prompts/ (ou caminho equivalente) dentro do repositório real Field Atlas. Não substitua os documentos/arquivos do jogo. Abra o projeto no Codex e envie:

> Leia docs/prompts/FIELD-ATLAS-PROMPTS-V2-V5/PROMPT-MESTRE.md, INDICE-FASES.md, ROADMAP-PRODUTO.md, CONTRATO-ENGENHARIA-DDD.md e CONTRATO-QA-GATES.md, além do AGENTS.md e documentação vigente do projeto. Execute a P47 e continue em ordem até P80, aproveitando todas as funcionalidades já implementadas. Implemente, rode o jogo e os testes reais, corrija e atualize os relatórios após cada fase. Não marque gates pendentes como PASS. Priorize a P54A (raridade e encontros lendários/míticos) e P64A (HUD e preparação de expedição) nos respectivos blocos. Quando concluir V3, reporte os gates e o que falta; V4/V5 são blocos opcionais planejados, executar conforme minha orientação.

Para corrigir as duas observações recentes com urgência, execute P47 e utilize P54A/P64A em modo hotfix incremental, auditando os pré-requisitos existentes, fazendo regressões e registrando o que ficou pendente antes de voltar à sequência. Não simplifique a política de encontros para uma lista de nomes ou o HUD para alteração apenas de CSS.

## Blocos
| Bloco | Fases | Foco |
|---|---|---|
| 01 | P47–P51 (5) | Auditoria real, lacunas V1, DDD, Clean Code, CI e skills |
| 02 | P52–P67 + P54A/P64A (18) | Gameplay, ecossistema/raridade, mundo Blender, hub/rotas/interiores, HUD, tutorial e Manual de Campo |
| 03 | P68–P80 (13) | Campanha, NPCs, missões, economia, cinco capítulos, coop e QA |
| 04 | P81–P84 (4) | Pós-campanha, eventos, expansão e validação (opcional) |
| 05 | P85–P89 (5) | Backend/coop existente, soak, rankings, operação e gate final (opcional) |

## Arquivos de orientação
- PROMPT-MESTRE.md — execução contínua com retomada, critérios e limites.
- ROADMAP-PRODUTO.md — adendo de produto, loop, referências de arquitetura de RPGs clássicos, capítulos e política de encontros/HUD.
- CONTRATO-ENGENHARIA-DDD.md — fronteiras, context map, invariantes, Clean Architecture/Clean Code/DDD, SDD, governança e skills, CI/segurança/observabilidade.
- CONTRATO-QA-GATES.md — critérios objetivos de código, conteúdo, gameplay, visual, GPU, 4 clientes, saves, UX e release; status por evidência.
- INDICE-FASES.md — sequência, dependências e resultado esperado de cada prompt.
- 00-REFERENCIAS/ — GDD original, índice/contrato V1 preservados e prompts auxiliares Blender/grounding.
- 06-MODELOS/ — modelos de SPEC, ADR, QA e skill/rule.
- CHECKSUMS-SHA256.txt — integridade dos arquivos.

## Decisões que orientam a implementação
Manter stack e arquitetura existentes quando coerentes (GDD propõe TS strict, React/Vite, Babylon.js, Node TS/Fastify, PostgreSQL, Blender headless). DDD para limites e invariantes, não classes obrigatórias no hot path. Campanha sobre expedições existentes, solo completo e coop opcional, controle de Pokémon ativo, resultados persistentes legítimos. Mapas/cenários/edifícios, interface e narrativa originais; usar recursos de Pokémon somente com autorização e proveniência. Nomes de capítulos provisórios, ajustar aos nomes já existentes sem quebrar IDs/saves. Armas/ataques, ferramentas de controle, condições de espécie e itens refletem conteúdo real. Sem clones de mapas/efeitos/UI, músicas protegidas ou distribuição automática.

A primeira versão do pacote não certifica o jogo nem executa Blender/testes do repositório. O agente de implementação seguirá todas as fases e produzirá evidências. Em caso de aprofundar V4 ou V5, leia o relatório P80 e confirme escopo. Não tratar "publicar" como implícito.
