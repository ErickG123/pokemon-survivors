# Sprites e animação

tools/import-sprites.mjs lê AnimData.xml e sombras de origem do SpriteCollab fixado. O manifesto em packages/game-content/data/sprites.json guarda dimensões, durações e centros das sombras por direção e quadro. O centro da sombra é uma proposta de apoio a revisar visualmente. O renderer transforma a âncora no plano da câmera sem deslocar a entidade.

Preserve a proporção e a arte original. Use nearest para pixel art. Verifique créditos e licença de cada contribuição antes de importar. A escala atual normaliza a altura visível do idle, com limitações para espécies muito diferentes. Novas formas precisam de revisão de tamanho e contato.

O clipe de ataque começa no evento do núcleo e o inimigo prepara o golpe durante `windup`. Não calcule quadro por `tick % total` em ações. Carregue os atlas em `load()` para ninguém entrar em cena só com a sombra.

Alterações de atlas, espelhamento, animações e billboard exigem testes de metadados e captura de idle, movimento e ataque. Confira direções e estados no laboratório.
