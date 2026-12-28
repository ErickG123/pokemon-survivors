# V8.1 — Regras de jogo

Completa a [V8](../v8/README.md). Os números moram no código; aqui está o porquê.

## Catálogo

- `availability()` classifica cada espécie: inicial, em campo, só por evolução, só por evento ou sem caminho, com o motivo. A Pokédex usa o mesmo conjunto.
- Forma restrita nunca é alcançada por evolução. Retrato: [catalog.md](../../qa/v8.1/catalog.md), refeito com `pnpm qa:catalog`.

## Evolução

- Nos níveis 3 e 6 da saída, cada criatura ganha um **direito**. Ele fica guardado até ser usado ou a saída acabar, e nunca passa das formas que restam.
- Com um só caminho, evolui sozinha. "Decidir cada evolução" faz o jogo esperar o pedido. Com mais de um caminho, a escolha é sempre do jogador.
- Caída, preparando golpe, esquivando ou atordoada, a criatura não evolui; o direito continua.
- O caminho permanente se escolhe na Coleção e vale para treino e domínio.
- As condições da fonte (pedra, troca, horário) seguem só como referência. No jogo valem os níveis da saída.

## Eventos em grupo

- Todos precisam ter aberto o encontro. Convite não libera: a sala não começa e ninguém paga.
- Quem chama paga o material. Se a sessão não acontecer, ele volta.
- Uma esfera por vez. A criatura restrita é só de quem a conteve; captura comum continua sendo do grupo.
- Todos recebem a recompensa do evento, a única uma vez por conta.
- A vida do chefe cresce 60% por participante extra.

## Dificuldade

- Selvagens comuns revezam: no máximo dois avisos ao mesmo tempo, um se houver guardião na luta. Grupos maiores têm mais.
- **Ritmo tranquilo**, só no jogo local: metade do dano, avisos 35% mais longos, 30% menos créditos e pesquisa.
- A derrota mostra o que mais feriu a equipe e uma sugestão.

## Incursões novas

| Lugar | Exige | Mecanismo | Chefe | Primeira conclusão |
|---|---|---|---|---|
| Cripta das Marés | Cap. 3 | alavancas viram a maré: umas passagens secam, outras alagam | Barbaracle | Sino da Maré |
| Caverna da Brasa | Cap. 4 | fissuras em ritmo fixo; cada válvula cala as suas; rota curta ou longa | Centiskorch | Couro de Basalto |
| Santuário dos Ventos | Cap. 4 e Memorial | rajadas empurram; discos se alinham pelas inscrições | Corviknight | Lente de Mira |
| Câmara do Horizonte | Cap. 5 e Santuário | cartas, anéis, cristais com prazo e teto instável | Aegislash | Insígnia do Horizonte |

- Disco e alavanca aceitam um toque por vez. Sozinho, quem vira a maré sempre alcança uma alavanca.
- Todas funcionam em grupo.

## Base e porto

- Laboratório, posto e clínica têm interior. A porta leva à sala; o balcão abre o mesmo serviço do menu.
- **Cais da Base:** parte para qualquer região aberta. Encerra a visita: como extração, se o contrato estiver cumprido.
- **Cais do porto:** segunda saída da região, com a mesma regra do círculo.

## Equipamentos

- Uma peça por criatura, trocada na Coleção. Em uso, sai do estoque e não pode ser vendida.
- O efeito entra por `modOf`, `techniqueOf`, `applyEffect` ou vida máxima, sem somar no ator. Trocar não acumula.
- Peças vêm do posto, de baús, de guardiões e da primeira conclusão das incursões. Selvagem comum não derruba.

| Peça | Efeito |
|---|---|
| Bracelete de Trilha | velocidade +7% |
| Talismã de Pedra | vida máxima +20 |
| Nó de Musgo | abaixo da metade, +1 de vida por segundo |
| Lente de Mira | alcance da técnica +1 m |
| Fio do Véu | efeitos ruins duram 40% menos |
| Couro de Basalto | dano recebido −8% |
| Sino da Maré | recarga −8% |
| Insígnia do Horizonte | dano causado +10% |

## Controle e som

- Controle no mapeamento padrão do navegador, traduzido para as mesmas teclas. Diálogos aceitam direcional e A.
- Ambientação gerada na hora, uma escala por lugar, com volume próprio.
