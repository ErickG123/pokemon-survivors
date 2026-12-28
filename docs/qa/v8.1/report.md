# V8.1 — Relatório (C01–C13)

- **Data:** 28/12/2026. **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Versões:** `worldVersion` 7, `contentVersion` 1. Nenhuma migração nova de banco.
- **Ambiente:** Linux, 2 núcleos, 8 GB, sem GPU (SwiftShader), Chromium headless, PostgreSQL 16, Blender 5.2.5.
- **Leia junto:** [regras](../../specifications/v8.1/README.md) · [catálogo](catalog.md) · [ADR 009](../../architecture/adr/009-choices-hazards-and-gear.md) · [prompt](../../prompts/v8.1/PROMPT-V8.1-CONTENT-COMPLETION.md)

## Situação por fase

| Fase | Situação | Observação |
|---|---|---|
| C01 | PASS | V8 em `main` (`29f1111`), CI aprovada, pasta do PC atualizada e limpa |
| C02 | PASS | 418 obtíveis e 81 sem caminho, cada uma com motivo |
| C03 | PASS | A perda de 15–20% não se confirmou em medição justa. Detalhes abaixo |
| C04 | PASS | Gruta e Vigília do Vento Alto jogadas no navegador, com Tornadus capturado e salvo |
| C05 | PASS | Adiar, escolher ramo e fixar caminho na base; no coop, por protocolo |
| C06 | PASS | Dois eventos em grupo, com 2 e 4 navegadores e queda no meio do chefe |
| C07 | PARCIAL | Picos reduzidos e causa da derrota visível. Falta playtest com pessoas |
| C08 | PASS | Quatro incursões, cada uma jogada inteira no navegador |
| C09 | PASS | Três interiores, cais da base e embarque no porto. Porto e Caldeira não têm interior |
| C10 | PASS | Oito peças com efeito testado |
| C11 | PARCIAL | Controle, ambientação e foco prontos. Leitor de tela e aparelho físico não testados; toque não feito |
| C11 · senha | BLOQUEADA | Recuperação depende de serviço de e-mail autorizado |
| C12 | PARCIAL | Automação completa. Faltam GPU física, Windows, leitor de tela e pessoas |
| C13 | PASS | Regras, ADR, manual, índices e continuidade |

## Incursões e eventos

| Lugar | Simulação | Navegador, sozinho | Em grupo |
|---|---|---|---|
| Memorial, Torre do Véu | sim | sim | protocolo |
| Gruta dos Ecos | sim | sim | protocolo |
| Cripta, Brasa, Ventos, Horizonte | sim | sim | protocolo, 4 clientes |
| Vigília da Sombra | sim | sim | protocolo e 4 navegadores |
| Vigília do Vento Alto | sim | sim | 2 navegadores |

## Defeitos encontrados e corrigidos

| Defeito | Correção |
|---|---|
| Espaço, apertado na hora da derrota, acionava "Voltar à base" e o relatório sumia | O foco vai para o título |
| Quatro toques juntos no mesmo disco davam uma volta completa e a etapa não andava | Um toque por vez |
| Seis selvagens avisavam golpes ao mesmo tempo | Revezamento |
| Cor do botão "Adiar" igual ao fundo | Contraste próprio |
| Lago e corrimão fechavam passagens da Cripta | Planta corrigida, pega pelo teste antes do navegador |
| Criatura caída perdia a evolução daquele nível | O direito fica guardado |
| Evento registrava captura para todo o grupo | Só para quem conteve |

## Desempenho

Builds compiladas, rodadas alternadas, mesmo sorteio, 1280×720, qualidade média, por software. Média do quadro em ms, mediana entre rodadas. Dados em [performance.json](performance.json).

| Região | V7 | V8 | V8.1 |
|---|---|---|---|
| Floresta | 114 | 116 | 127 |
| Costa | 95 | 92 | 104 |
| Base | 106 | 105 | 109 |
| Caldeira | 84 | 89 | 88 |
| Observatório | 106 | 107 | 102 |

- **Floresta e Costa** foram repetidas com seis rodadas e a máquina livre: 119 contra 119 e 100 contra 96. A diferença da tabela é ruído, da ordem de 10%.
- **Por que a V8 parecia 15–20% mais lenta:** a medição antiga usou uma rodada só, com a V8 em modo de desenvolvimento e quadros arredondados de 16,7 em 16,7 ms.
- **Simulação:** de 0,32–0,52 ms por tick na V7 para 0,05–0,06 ms, com o índice de colisão.
- **Incursões novas:** 94 a 120 ms, na mesma faixa das antigas.
- A V8.1 desenha 19 a 21 lotes por quadro contra 14 na V7, por causa da variedade de criaturas. Não há medição em GPU física, então nenhuma promessa de 60 quadros.

## Dificuldade

Jogadores simulados, seis partidas por linha, vitórias em [balance.json](balance.json). Não substitui pessoas.

| Cenário | Atento, 1 no time | Distraído, 1 | Distraído, 3 | Distraído, 3, ritmo tranquilo |
|---|---|---|---|---|
| Cap. 1 | 6/6 | 6/6 | 6/6 | — |
| Cap. 2 | 6/6 | 2/6 | 5/6 | — |
| Cap. 3 | 6/6 | 6/6 | 6/6 | — |
| Cap. 4 | 6/6 | 0/6 | 2/6 | 6/6 |
| Cap. 5 | 6/6 | 0/6 | 0/6 | 3/6 |
| Memorial | 6/6 | 6/6 | 6/6 | — |
| Torre do Véu | 6/6 | 0/6 | 5/6 | 6/6 |
| Gruta dos Ecos | 6/6 | 0/6 | 6/6 | 6/6 |
| Cripta das Marés | 6/6 | 0/6 | 6/6 | 6/6 |
| Caverna da Brasa | 6/6 | 0/6 | 6/6 | 6/6 |
| Santuário dos Ventos | 6/6 | 0/6 | 6/6 | 6/6 |
| Câmara do Horizonte | 6/6 | 0/6 | 6/6 | 6/6 |
| Vigília da Sombra | 6/6 | 0/6 | 6/6 | — |
| Vigília do Vento Alto | 6/6 | 0/6 | 1/6 | — |

- O distraído não esquiva nem usa itens. Perder assim em risco alto é esperado; o que se corrigiu foi o excesso de avisos simultâneos.
- O robô atento, sozinho e sem treino, vence as seis partidas em todos os cenários.

## Testes

| Comando | Resultado |
|---|---|
| `qa:boundaries`, `typecheck`, `lint`, `assets:validate`, `qa:sprites`, `qa:docs`, `build` | Aprovados |
| `qa:unit` | 268 (eram 230) |
| `test:integration` | 2 |
| `QA_SLOW=4 pnpm test:e2e` | 39 testes (eram 27). A rodada completa final deu 37 em 37,2 min; os 2 restantes passaram depois de corrigidos, um deles 6 vezes seguidas |
| `qa:coop:protocol` 2 e 4 | Aprovados, com seis sessões por rodada |

Na rodada final, campanha, incursões e Vento Alto foram vencidos na primeira tentativa. O grupo de dois perdeu duas vezes o Vento Alto antes de vencer.

**Falhas no caminho.** O primeiro E2E completo caiu em P120: o robô próprio daquele teste não esquivava e perdeu para o guardião. Ele passou a usar o robô comum, com as mesmas exigências da loja. Na rodada final caíram o menu, que procurava o nome antigo do controle de volume, e a evolução, cujo roteiro ignorava a janela de melhoria aberta por cima ou acabava antes do nível 3. Os dois eram roteiros de teste.

**Asserções alteradas.** A evolução acontece no tick seguinte ao nível, não no mesmo. A clínica agora fica atrás da porta. O validador de mapas confere o tamanho pelos limites declarados.

## Soak

90,6 minutos contínuos com quatro clientes por protocolo, sem renderização, contra o mesmo processo da API. Dados em [coop4-soak.json](coop4-soak.json).

- **Cada rodada:** Caps. 1 e 2, compras, Memorial, Vigília da Sombra duas vezes com queda no meio do chefe, equipamento disputado e uma incursão em rodízio, entre seis.
- **Resultado:** 27 rodadas, 26 aprovadas e 1 sinalizada.
- **A sinalizada:** o verificador acusou captura duplicada. O registro mostra 1 lançamento, 1 esfera gasta e 1 captura: a esfera foi no vizinho mais próximo, e o verificador olhava só o alvo combinado. O verificador foi corrigido depois do soak e passou com 2 e 4 clientes.
- **Servidor:** 60 a 62 ticks por segundo, memória estável em até 241 MB.
- **Limite:** são robôs sem tela. Não substitui quatro navegadores com GPU nem pessoas.

## Evidência visual inspecionada

- Resultados: [Gruta](evidence/gruta-resultado.jpg), [Vento Alto](evidence/vento-alto-resultado.jpg), [Cripta](evidence/cripta-resultado.jpg), [Brasa](evidence/brasa-resultado.jpg), [Ventos](evidence/ventos-resultado.jpg), [Horizonte](evidence/horizonte-resultado.jpg).
- Mapas em jogo: [Cripta e Brasa](evidence/mapas-cripta-brasa.jpg), [Ventos e Horizonte](evidence/mapas-ventos-horizonte.jpg), [interiores e cais](evidence/interiores-e-cais.jpg).
- Sistemas: [evolução](evidence/evolucao-escolha.jpg), [equipamento](evidence/colecao-equipamento.jpg), [posto por dentro](evidence/interior-posto.jpg), [cais](evidence/cais.jpg), [evento em grupo](evidence/evento-coop-4.jpg).

## Pendências

- **Com você:** GPU e Windows ([roteiro](../v6.1/gpu-runbook.md)), pessoas jogando ([roteiro](../v6.1/playtest-script.md)), leitor de tela e controle físico.
- **Depende de decisão:** serviço de e-mail para recuperar senha.
- **Conteúdo:** 81 espécies restritas ou de chefe sem caminho; interiores no Porto e na Caldeira; toque; música composta. A ambientação atual é gerada pelo jogo.
- **Vídeo de gameplay:** não gravado.
