# V7 — Relatório (P128–P144)

- **Data:** 27/12/2026. **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Versões:** `worldVersion` 5, `contentVersion` 1. **Ambiente:** Linux, 2 núcleos, sem GPU (SwiftShader), Chromium headless, PostgreSQL 16, Blender 5.2.5.
- **Leia junto:** [baseline](baseline.md) · [regras](../../specifications/v7/README.md) · [ADR 007](../../architecture/adr/007-timed-combat-and-foe-minds.md) · [prompt](../../prompts/v7/PROMPT-V7-WORLD-GAMEPLAY-OVERHAUL.md)

## O que mudou para quem joga

- **Golpes têm peso.** Há preparação, saída e impacto. Alguns viram projéteis que param na pedra. A esquiva cancela e atravessa tiros.
- **Selvagens lutam diferente.** Um corre para cima, outro atira de longe, outro investe. Percebem, avisam, contornam muros e desistem.
- **Captura sem mistério.** Um cartão mostra o alvo e o motivo antes da tecla. O resultado só existe no fim da contenção.
- **O risco da região é real.** Vida e dano crescem de 1 a 5.
- **As trilhas laterais têm recompensa.** Três amostras e um baú por região.
- **Os prédios da base funcionam** quando se entra neles.
- **As dicas iniciais seguem o que o jogador faz.**

## Situação por fase

| Fase | Situação | Observação |
|---|---|---|
| P128 | PASS | 14 defeitos confirmados, 5 suposições do prompt já resolvidas antes |
| P129 | PASS | Direção e piloto já existiam desde a RV02–RV03; reaproveitados |
| P130 | PARCIAL | Pipeline ampliado com pontos e objetos. Não há dois pisos andáveis sobrepostos: sob a ponte não se passa |
| P131 | PASS | Baú e amostras com estado, por bioma |
| P132 | PARCIAL | Só existem clipes autorizados de parado, andando e ataque. Ferido e derrota usam clarão e dissolução |
| P133 | PASS | Quatro estilos e quatro estados |
| P134 | PASS | Uma identidade por golpe, do início ao acerto |
| P135 | PASS | Existe um só tipo de esfera em campo, então não há seleção |
| P136 | PARCIAL | Experiência e golpes persistentes claros. A evolução em campo segue automática no nível 3: não dá para adiar |
| P137 | PASS | Serviços pelo mundo e pelo menu com a mesma regra |
| P138 | PARCIAL | HUD e dicas prontos. Zoom de 150% e leitor de tela não testados |
| P139 | PASS | Cinco capítulos em sequência, no navegador e no mesmo save. As saídas são curtas: 23 a 48 s para o robô |
| P140 | PASS | Dois e quatro navegadores, queda e volta |
| P141 | PARCIAL | Medições abaixo. Os laboratórios existentes foram mantidos, sem inspetor novo de captura |
| P142 | PASS | Tabela abaixo |
| P143 | PARCIAL | Soak de 90 min feito na V6.2. Falta GPU física e pessoas |
| P144 | PASS | ADR, regras, índices e continuidade |

## Testes

| Comando | Resultado |
|---|---|
| `qa:boundaries`, `typecheck`, `lint`, `assets:validate`, `qa:sprites`, `qa:docs`, `build` | Aprovados |
| `qa:unit` | 166 (eram 132) |
| `test:integration` | 2 |
| `QA_SLOW=4 pnpm test:e2e` | 22 de 22 (13,3 min). Campanha vencida na primeira tentativa em cada capítulo |
| `qa:coop:protocol` 2 e 4 · `qa:coop` · `qa:coop4` | Aprovados |

**Asserções alteradas.** Testes que esperavam dano ou captura no mesmo tick agora esperam o tempo do golpe. O tutorial verifica o texto novo.

**Falhas no caminho.** Uma rodada do E2E deu 20 de 22: o teste do tutorial procurava o texto antigo, e o cliente recusou o servidor da V6.2, ainda no ar por causa do soak, por versão de mapa diferente. A segunda era a proteção agindo.

## Equilíbrio

Jogadores simulados, seis partidas por linha, vitórias em [balance.json](balance.json). Não substitui pessoas.

| Cenário, sozinho | Atento | Distraído |
|---|---|---|
| Cap. 1 (risco 1) | 6/6 | 6/6 |
| Cap. 2 (risco 2) | 6/6 | 3/6 |
| Cap. 3 (risco 3) | 6/6 | 6/6 |
| Cap. 4 (risco 4) | 5/6 | 0/6 |
| Cap. 5 (risco 5) | 6/6 | 0/6 |
| Guardiões na floresta | 6/6 | 0/6 |

O Cap. 3 é de pesquisa e permite passar correndo; por isso sai mais fácil que o 2. A Defesa fica fácil para o atento depois do nível 10, porque as melhorias se acumulam.

## Desempenho

p50 e p95 do quadro em ms, 1280×720, qualidade média, por software. Dados em [performance.json](performance.json).

| Região | V6.2 | V7 |
|---|---|---|
| Floresta | 117 / 133 | 117 / 150 |
| Costa | 100 / 117 | 100 / 117 |
| Base | 100 / 117 | 117 / 133 |
| Caldeira | 83 / 100 | 83 / 100 |
| Observatório | 100 / 117 | 100 / 117 |

O tick médio caiu de 0,210 para 0,194 ms em 10 mil ticks de Defesa. O pacote de rede caiu de 17 para 11 KB. A memória ficou estável após oito trocas de região.

## Evidência visual inspecionada

- [selvagens-avisos.jpg](evidence/selvagens-avisos.jpg): tiro, investida, investida do guardião e corte. Laboratório.
- [bau-e-amostras-por-bioma.jpg](evidence/bau-e-amostras-por-bioma.jpg): antes e depois do uso, em quatro biomas. Laboratório.
- [captura-e-projeteis.jpg](evidence/captura-e-projeteis.jpg): sucesso e falha idênticos até o desfecho. Laboratório.
- [hud-captura-e-ruina.jpg](evidence/hud-captura-e-ruina.jpg): jogo normal.

## Pendências

1. GPU física no Windows e playtest humano, para sair de `PLAYABLE_WITH_LIMITATIONS`.
2. Evolução adiável em campo (P136).
3. Duração das expedições: decidir com pessoas se 1 a 2 minutos é o ritmo desejado.
4. Zoom de 150% e leitor de tela (P138).
5. Piso sobreposto (P130), só se algum mapa futuro precisar.
