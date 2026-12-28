# V7 — Baseline e diagnóstico (P128)

- **Versão medida:** `e2004e9` (V6.2), em 27/12/2026. Linux, 2 núcleos, sem GPU.
- **Método:** 39 partidas completas no núcleo, com jogador simulado, e leitura do código. O jogo já tinha sido percorrido no navegador na V6.2.

## O que o prompt supunha e já não vale

| Suposição | Situação em `e2004e9` |
|---|---|
| Floresta plana, trilhas retas, ruína-placeholder | Resolvido na RV03: relevo, riacho, ponte, ruína modular, sete layouts |
| Minimapa em cruz fixa | Resolvido: recorte da própria pintura do chão |
| Personagens amontoados | Resolvido: formação em V, separação e rastro |
| Evolução que só troca texto | Resolvido: sequência com as duas formas |
| Golpes, passivas, pesquisa e clínica decorativos | Resolvido na V6.2 |

## Defeitos confirmados

| ID | Gravidade | Achado | Evidência |
|---|---|---|---|
| D1 | Alta | Defesa de 3 minutos terminava em 31 s: derrotar 5 e extrair encerrava o modo | Simulação, mapas 0, 3 e 4 |
| D2 | Alta | O risco de 1 a 5 era só desenho: vida e dano iguais em todas as regiões, capítulos de 20 a 30 s | `makeActor`, simulação |
| D3 | Alta | Desfecho da captura sorteado no lançamento; a cena de 1,5 s encenava um resultado já gravado | `resolveCapture` |
| D4 | Alta | Dano no mesmo tick do clique, sem preparação nem projétil | `strike` |
| D5 | Alta | Golpes, auto-ataque e captura atravessavam paredes | Sem teste de visão |
| D6 | Média | Selvagens corriam em linha reta e travavam em muros; notavam a 15 m, através de tudo, e nunca desistiam | `step` |
| D7 | Média | Todos os selvagens lutavam igual | Um só ataque corpo a corpo |
| D8 | Média | O golpe avisado ficava suspenso se o alvo saísse, e acertava sem aviso novo quando ele voltava | `windup` pausado fora do alcance |
| D9 | Média | As trilhas secundárias não tinham o que achar | Manifestos sem pontos de interação |
| D10 | Média | Prédios da base sem função no mundo 3D | Serviço só no menu |
| D11 | Média | Recusa da captura só aparecia depois de apertar a tecla | HUD |
| D12 | Baixa | Dicas iniciais avançavam em quatro passos fixos e as lições eram marcadas à mão | `tutorialStep` |
| D13 | Baixa | Cap. 5 manda superar o guardião, mas dava para ignorá-lo | Texto e regra divergentes |
| D14 | Média | Dois golpes tiravam 31 de 36 de vida: enfraquecer sem matar era sorte | Captura de tela da V7 em andamento |

## Fora do alcance desta máquina

GPU física, 60 fps e avaliação por pessoas.
