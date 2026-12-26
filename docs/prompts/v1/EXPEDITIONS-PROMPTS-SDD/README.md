# Expeditions — Pacote completo de prompts SDD

**Versão:** 1.0 · **Data:** 26/12/2026 · **Codinome:** Expeditions

Este pacote contém os documentos-base, um prompt mestre, o contrato compartilhado de qualidade, o índice de execução e 47 prompts especializados (P00 a P46) e cinco prompts complementares opcionais (E01 a E05). A etapa P03 utiliza o prompt auxiliar de automação do Blender, incluído integralmente nas referências. Os arquivos descrevem a implementação futura; nenhum jogo, instalação, download de assets ou teste de gameplay foi executado neste pacote.

## Como começar

1. Extraia o pacote para um diretório do repositório do jogo (por exemplo `docs/prompts/`). Mantenha a organização relativa dos arquivos.
2. Abra o repositório com o Codex e informe: “Leia o PROMPT-MESTRE.md deste pacote e execute as fases em sequência. Use o GDD, o contrato de QA e o índice. Implemente, teste e documente cada etapa, mantendo a continuidade.”
3. Para execução individual, envie a fase desejada com a instrução de ler o prompt mestre e o contrato antes de começar. O arquivo `INDICE-FASES.md` indica a sequência.
4. Após cada fase, o agente deverá registrar o status e evidências em `docs/production/` e `docs/qa/` no repositório real.

A sequência assume um projeto web-first e local-first, com multiplayer online posterior. A etapa P00 resolve as decisões de design ainda abertas. P01–P04 devem validar a estética, engine, sprites, dados e produção automatizada de ambientes antes de ampliar conteúdo. O primeiro combate integrado é um marco cedo (até P09). A primeira expedição persistente completa é formada nas fases P22–P33, e a V1 local é consolidada em P37. O release técnico online/staging é P46. As expansões E01–E05 podem ser executadas depois dos pré-requisitos indicados quando estiverem no escopo aprovado. A disponibilização externa depende das permissões dos assets e autorização do usuário.

## Conteúdo

- `PROMPT-MESTRE.md` — instrução de execução contínua.
- `CONTRATO-IMPLEMENTACAO-E-QA.md` — regras compartilhadas e gates.
- `INDICE-FASES.md` — mapa de dependências e entregas.
- `00-REFERENCIAS/` — cópias do GDD original e do prompt auxiliar Blender, preservadas.
- `01-FUNDACAO/` a `06-ONLINE-RELEASE/` — prompts do roadmap principal.
- `07-EXPANSOES-OPCIONAIS/` — expansão de regiões, catálogo, mobile/PWA, arena/eventos/social e QA pós-expansões.
- `CHECKSUMS-SHA256.txt` — integridade dos arquivos.

O pacote utiliza os recursos Pokémon identificados como fontes para avaliação e importação permitida. Não inclui sprites, modelos, gravações ou código de terceiros. Os efeitos, interface e cenários exclusivos de outros jogos não fazem parte deste pacote. O nome definitivo do jogo e as condições de distribuição ainda precisam ser resolvidos na fase de design e antes de publicar.
