# V8 e AUX — Relatório (P145–P158 · AUX01–AUX10)

- **Data:** 28/12/2026. **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Versões:** `worldVersion` 6, `contentVersion` 1. Nenhuma migração nova de banco.
- **Ambiente:** Linux, 2 núcleos, sem GPU (SwiftShader), Chromium headless, PostgreSQL 16, Blender 5.2.5.
- **Leia junto:** [regras](../../specifications/v8/README.md) · [importação](import.md) · [ADR 008](../../architecture/adr/008-roster-loot-and-ventures.md) · [prompts](../../prompts/v8/PROMPT-V8-WORLD-DISCOVERY.md)

## O que mudou para quem joga

- **499 espécies** com sprite licenciada; 418 podem ser obtidas (416 em campo ou por evolução, 2 em eventos). Cada saída sorteia até 11 do habitat.
- **Três incursões:** Memorial das Lanternas, Torre do Véu e Gruta dos Ecos.
- **Dois eventos com encontro exclusivo:** Marshadow e Tornadus, com regra própria de captura.
- **O caminho tem o que fazer:** capim alto, frutas, ervas, minério e pesca.
- **Regiões abrem com a campanha**, e a tela diz o que falta.
- **Pokédex, conquistas, loja, bolsa e efeitos** ligados às mesmas regras no solo e no coop.

## Situação por fase

| Fase | Situação | Observação |
|---|---|---|
| P145 | PASS | Lacunas encontradas estão em "Defeitos corrigidos" |
| P146 | PARCIAL | Dados de 499 espécies, sem rede em jogo. 474 espécies ficam fora por licença |
| P147 | PASS | Uma regra de acesso para tela, núcleo e sala |
| P148 | PASS | Flora, pontos e portões gerados no Blender |
| P149 | PASS | Coleta e pesca funcionam. A noite e a chuva, que já existiam, mudam a fauna |
| P150 | PARCIAL | Serviços existentes funcionam na base. Não há interiores 3D nem embarcadouro |
| P151 | PASS | Etapas declarativas, portões com colisão, retorno ao último portão |
| P152 | PASS | Memorial e Torre jogados do início ao fim no navegador |
| P153 | PARCIAL | Gruta dos Ecos pronta e simulada. Os outros quatro locais não foram construídos nem aparecem no jogo |
| P154 | PARCIAL | Dois eventos, só individuais. A Vigília da Sombra foi jogada no navegador; a do Vento Alto, apenas simulada |
| P155 | PARCIAL | Treino e domínio persistem. A evolução em campo não pode ser adiada e usa só o primeiro ramo |
| P156 | PASS | Medido de 1280×720 a 2560×1440, com interface em 130% na menor |
| P157 | PASS | Coop, saves e balanceamento abaixo |
| P158 | PARCIAL | Falta GPU física, Windows e pessoas |
| AUX01 | PASS | Catálogo único de itens, efeitos e sorteios |
| AUX02 | PASS | Avistada, registrada e estudada, separadas da coleção |
| AUX03 | PASS | Lidas de fatos do progresso; resgate único |
| AUX04 | PASS | Um sorteio, com chances visíveis no Laboratório |
| AUX05 | PASS | Baús, selvagens, guardiões e coleta |
| AUX06 | PASS | Compra e venda por quantidade, com o saldo final à vista antes de comprar |
| AUX07 | PASS | Quatro espaços em campo. Não há equipamentos vestíveis |
| AUX08 | PASS | Nove efeitos no relógio da simulação |
| AUX09 | PARCIAL | Leitor de tela não testado |
| AUX10 | PASS | Dois resgates ao mesmo tempo pagam uma vez |

## Defeitos corrigidos

| Defeito | Correção |
|---|---|
| Botão selecionado ficava branco sobre branco com o mouse em cima | Contraste próprio para o estado |
| "Entrar na Floresta" aparecia em outras regiões | Texto por região |
| Fantasmas eram imunes a todo golpe básico | O básico causa ao menos metade |
| Chefe de incursão desistia e se curava com a equipe na porta | Não larga nem se cura com alguém por perto |
| Carteira cortada em 1920×1080 e nomes cortados em 130% | Painel mais largo e medidas relativas ao texto |
| Mareep sem região possível, item inexistente na tabela de selvagens, ordem viciada das lanternas | Dados corrigidos e testes que recusam a volta |
| Caminho e colisão consultavam todos os sólidos do mapa | Índice por quadrado de 2 m, igual ao cálculo antigo em 120 mil pontos |

## Testes

| Comando | Resultado |
|---|---|
| `qa:boundaries`, `typecheck`, `lint`, `assets:validate`, `qa:sprites`, `qa:docs`, `build` | Aprovados |
| `qa:unit` | 230 (eram 166) |
| `test:integration` | 2 |
| `QA_SLOW=4 pnpm test:e2e` | 27 de 27 (19,6 min). Campanha, Memorial e Torre na primeira tentativa |
| `qa:coop:protocol` 2 e 4 · `qa:coop` · `qa:coop4` | Aprovados, com queda e volta |

**Falhas no caminho.** A rodada anterior do E2E deu 25 de 27. O corte de texto era defeito real. O teste de auto-ataque andava até perto e esperava 1 s; com fauna variável, o selvagem podia fugir. Agora ele anda até o golpe acontecer, com prazo, e exige o mesmo resultado. Antes disso, a Torre não terminou uma vez: o robô calculava rotas devagar demais, e o índice de colisão resolveu.

**Asserções alteradas.** O bloqueio das Trilhas e do Porto, a fauna fixa por região e os textos de partida seguem as regras novas.

## Equilíbrio

Jogadores simulados, seis partidas por linha, vitórias em [balance.json](balance.json). Não substitui pessoas.

| Cenário | Atento, 1 no time | Distraído, 1 no time | Distraído, 3 no time |
|---|---|---|---|
| Cap. 1 | 6/6 | 6/6 | 6/6 |
| Cap. 2 | 6/6 | 2/6 | 5/6 |
| Cap. 3 | 6/6 | 5/6 | 6/6 |
| Cap. 4 | 5/6 | 0/6 | 2/6 |
| Cap. 5 | 6/6 | 0/6 | 0/6 |
| Memorial | 6/6 | 6/6 | 6/6 |
| Torre do Véu | 6/6 | 0/6 | 5/6 |
| Gruta dos Ecos | 6/6 | 0/6 | 5/6 |
| Vigília da Sombra | 6/6 | 0/6 | 6/6 |
| Vigília do Vento Alto | 5/6 | 0/6 | 1/6 |

As incursões duram de 36 a 56 s para o robô atento, que não lê nem explora. A duração para pessoas não foi medida.

## Desempenho

p50 e p95 do quadro em ms, 1280×720, qualidade média, por software. Dados em [performance.json](performance.json). A coluna da V7 é da medição de 27/12.

| Região | V7 | V8 |
|---|---|---|
| Floresta | 117 / 150 | 133 / 150 |
| Costa | 100 / 117 | 100 / 117 |
| Base | 117 / 133 | 117 / 133 |
| Caldeira | 83 / 100 | 100 / 117 |
| Observatório | 100 / 117 | 117 / 117 |
| Memorial · Torre · Gruta | — | 117 / 117 · 83 / 100 · 117 / 133 |

Três regiões ficaram um degrau mais lentas por software, com mais objetos na cena. O efeito em GPU real não foi medido. A memória foi de 54,0 para 56,2 MB após oito trocas de região. O maior pacote de rede tem 11,9 KB.

As sprites somam 27 MB em disco; a partida carrega só as do próprio elenco.

## Evidência visual inspecionada

- Regiões novas: [Memorial](evidence/mundo-memorial.jpg), [Torre](evidence/mundo-veil.jpg), [Gruta](evidence/mundo-echo.jpg).
- Jogo normal: [coleta](evidence/coleta-em-campo.jpg), [resultado do Memorial](evidence/memorial-resultado.jpg), [resultado da Torre](evidence/torre-resultado.jpg), [resultado com itens](evidence/resultado-com-itens.jpg).
- Telas: [Pokédex](evidence/pokedex.jpg), [conquistas](evidence/conquistas.jpg).

## Pendências

- **Espécies fora:** 474 têm sprites extraídas de jogo comercial (crédito CHUNSOFT). Por isso há só 19 das quatro primeiras gerações.
- **Conteúdo em backlog:** Caverna da Brasa, Santuário dos Ventos, Cripta das Marés e Câmara do Horizonte; interiores; eventos em grupo.
- **Evolução:** escolher o ramo e adiar a mudança em campo.
- **Não verificado:** GPU física, Windows, leitor de tela, playtest humano e soak longo da V8. Sem vídeo de gameplay.
