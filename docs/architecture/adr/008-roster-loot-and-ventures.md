# ADR 008 · Elenco por dados, sorteio único e incursões declarativas

- **Data:** 28/12/2026
- **Estado:** aceita

## Contexto

O jogo tinha 12 espécies escritas à mão, itens com efeito só na partida e missões presas a um mapa. A V8 pede centenas de espécies, itens usados em campo e lugares com etapas.

## Decisão

1. **O elenco é a interseção de duas importações.** `import-sprites.mjs` traz do SpriteCollab só contribuições com licença comunitária. `import-reference.mjs` traz do espelho oficial da PokéAPI os dados das mesmas espécies. As duas usam revisão fixa e cache. Nada é lido da rede durante a partida.
2. **Comportamento derivado, exceções escritas.** Golpes, papel, passiva, estilo e habitat saem de tipo e atributos. Uma tabela pequena sobrescreve casos especiais.
3. **Um elenco por saída.** `Run.cast` limita texturas e dá identidade à expedição.
4. **Um sorteio de recompensa.** Cada fonte tem semente derivada da saída e do próprio identificador, separada do gerador da simulação.
5. **Efeitos são lista no ator, não números alterados.** Os multiplicadores são recalculados a cada leitura; expirar não precisa desfazer nada.
6. **Incursão é dado.** `ventures.ts` descreve etapas; `ventures.ts` do núcleo as executa; o Blender publica pontos, portões e postos no manifesto.
7. **Abrir portão cria outro mundo.** A saída troca o objeto `World` por uma cópia sem aqueles colisores, e as grades de navegação guardadas por mundo se refazem sozinhas. O cliente online repete a troca a partir de `opened`.

## Consequências

- Uma espécie nova entra rodando os dois importadores.
- `sprites.json` tem 1,7 MB. O renderer o carrega à parte; as telas usam um índice de 11 KB.
- Balancear espécie por espécie não é viável. O teste cobre limites, e a tabela de exceções resolve casos.
- `verified_runs` e o banco não mudam: tudo novo cabe em `profiles.progress`.
