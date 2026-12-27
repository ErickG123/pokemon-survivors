# Direção visual

Field Atlas é o diário de uma divisão de pesquisa em campo. Papel e tinta nos menus, mundo pintado e volumoso, sprites em pixel art como protagonistas. Nenhuma marca, tela, mapa ou arte de outro jogo foi incorporada.

## Mundo

- **Escala:** criatura normal 1,9 m visível, guardião 1,45×, porta 1,6 m, árvore 4 a 6 m, pilar 2,7 a 3,8 m.
- **Câmera:** ortográfica, 0,96 rad do zênite, meia altura de 8,8 m.
- **Luz:** sol à esquerda e à frente (−0,45; 0,80; 0,42). A sombra cai à direita e ao norte, assada no chão. Sombra fria, nunca preta.
- **Contraste:** o cenário é mais dessaturado que os sprites, que têm contorno escuro próprio e anel dourado sob o líder.
- **Composição:** toda trilha leva a um marco. Copas não nascem ao sul de uma trilha, onde cobririam o jogador. Clareiras de combate ficam livres. A borda é mata, encosta ou mar.
- **Oclusão:** o que cobre o líder vira trama perto dele. É cosmético; a colisão não muda.

| Mundo | Identidade | Marco | Lugares |
|---|---|---|---|
| Floresta de Âmbar | Mata clara com riacho | Santuário em ruínas | Carvalho ancião, acampamento, duas pontes |
| Trilha Norte | Mata alta e escura | Árvore-mirante | Lago de vitórias-régias, anel de cogumelos |
| Trilha Sul | Outono e lavoura | Moinho d'água | Campo cercado, fardos, cais de pesca |
| Porto das Marés | Enseada clara | Farol | Cabanas, píer, poça de maré, barcos |
| Base Âmbar | Praça calçada | Torre do sinal | Laboratório, clínica, posto, pátio de treino |
| Vila da Caldeira | Basalto e lava | Altar de obsidiana | Vila, ponte de pedra, fonte termal |
| Observatório | Planalto frio | Cúpula | Anel de pedra, esferas armilares |

## Cor com função

| Uso | Cor |
|---|---|
| Ação principal, objetivo, criatura capturável | Âmbar `#eeb040` |
| Informação, seleção em menu | Verde-azulado `#22645f` |
| Perigo, vida inimiga, recusa | Ferrugem `#b5472b` |
| Papel e tinta | `#f5ebd3` e `#26312f` |

A cor nunca é o único sinal: a barra capturável traz também uma estrela e a marca de 70%; vantagem e imunidade aparecem em texto, dano reduzido em número menor; o telegraph enche até o golpe.

## Interface

- **Tipografia:** Palatino/Book Antiqua nos títulos, Trebuchet/Segoe no restante. Sem fonte baixada.
- **Menus:** papel com curvas de nível, abas de fichário, um botão âmbar por tela.
- **HUD:** placas escuras pequenas nas bordas. O centro e a barra de ações não recebem avisos.
- **Movimento:** 140 ms em botões, 180 ms em janelas. Nada anima em movimento reduzido.
- **Ícones:** `apps/web/src/components/Icon.tsx`, traço de 2 px em grade de 24.

## Efeitos

Cada elemento tem forma própria: leque de folhas, jato que vira fumaça, fio de gotas, arco curto no golpe básico. O dano pertence ao núcleo; o efeito só o acompanha.
