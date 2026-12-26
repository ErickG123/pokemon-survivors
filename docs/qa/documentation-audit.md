# Auditoria documental

## Organização

Os pacotes de origem foram movidos para [prompts](../prompts/README.md). A V1 mantém as fases P00–P46 e expansões opcionais. O pacote V2–V5 mantém os blocos de consolidação, gameplay, campanha, endgame e online, além dos contratos, referências e modelos.

As especificações P00–P46 passaram a apontar para os prompts na nova localização. O índice da documentação, o índice de prompts e as orientações em AGENTS.md e .agents foram atualizados.

## Duplicatas e histórico

O GDD, o auxiliar Blender, o contrato V1 e o índice V1 têm cópias idênticas nas referências do pacote V2–V5. As cópias foram preservadas para manter a integridade histórica e os manifestos dos pacotes. Os prompts de fase foram preservados.

O índice V1 copiado em 00-REFERENCIAS continha links que pressupunham a árvore V1. Seus destinos foram ajustados para o pacote V1 centralizado. O conteúdo textual foi preservado. O SHA-256 original era `55e022cde562076880136f1814f4631665f69bf1d6d1dd343fc8d457eebdc591` e o atualizado é `ba9d5c0999de0c0d0d1e034300cd6b29254ed3e33761d3b335e65b6691655dd5`. O manifesto V2–V5 registra o valor atualizado.

## Logs

Nenhum log estava rastreado pelo Git. Foram removidos os 12 arquivos locais temporários `.cache-world.log`, `art-forest.log`, `build.log`, `coast-generation.log`, `preview.log`, `regen-12346.log`, `regen-12347.log`, `regen-23456.log`, `trees-generation.log`, `world-12346.log`, `world-12347.log` e `world-generation.log`. Relatórios Markdown e evidências foram preservados.

## Validação

- `pnpm qa:docs` verifica os destinos relativos nos documentos, incluindo AGENTS.md e .agents.
- Os 58 arquivos da V1 e os 60 do pacote V2–V5 foram conferidos contra seus manifestos SHA-256.
- `git check-ignore -v --no-index` confirmou `*.log`, `*.log.*` e `logs/` na raiz e em subdiretórios.
- `git ls-files` confirmou ausência de logs rastreados.
- A reorganização não reescreveu o histórico do Git.
