# Auditoria visual e de interface

## Baseline

O título anterior usava a câmera de gameplay e texto grande sobre uma cena estática. O HUD mostrava uma frase longa de atalhos e a seleção usava círculos genéricos. As capturas estão em evidence/grounding-before.

## Alterações verificadas

O título agora usa câmera própria, percurso decorativo independente da partida, pontos de luz e movimento reduzido. Os controles principais permanecem utilizáveis durante o carregamento. A composição usa a ruína e os assets do projeto. A seleção apresenta retratos animados, tipos, técnica e evolução. O HUD reúne ações curtas com as teclas configuradas, equipe, mapa e objetivo.

O fluxo inclui título, base, coleção, configurações, ajuda, laboratório, cooperação, jogo, pausa e resultado. O tutorial contextual pode ser dispensado e guarda a preferência local.

## Evidências

- evidence/grounding-final compara título, idle, diagonal e troca.
- evidence/grounding-current contém a captura mais recente com medidas.
- evidence/ux contém títulos em 1280×720, 1920×1080 e 1024×768, pista e pausa.
- pnpm qa:ux passou em Chromium com WebGL por software. A navegação testou movimento reduzido, câmera, zoom, congelamento, mapa e pausa.
- pnpm qa:performance registrou os tempos em benchmark.json. Com 0 e 400 instâncias adicionais, o p50 foi de cerca de 83 e 117 ms respectivamente. O ambiente por software não atingiu 60 FPS.

## Limitações

PARCIAL para a revisão integral. Faltam testes humanos de usabilidade, cobertura de leitores de tela, controles de gamepad e GPU alvo. O teste de desempenho usa uma cena de laboratório e não comprova o custo de uma sessão longa. O tempo de carregamento depende do dispositivo e da conexão.
