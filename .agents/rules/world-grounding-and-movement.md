# Apoio e movimento

A posição lógica x/z representa o apoio nos pés. Y cresce para cima. O core em packages/game-core/src/index.ts resolve deslocamento e colisores no plano. supportAt em grounding.ts fornece a altura da superfície. Os colisores são círculos no plano, independentes do billboard. O renderer usa a mesma posição de suporte para o sprite e a sombra.

As superfícies especiais da pista estão em grounding-track.ts. As cenas principais usam `terrain` e `decks` do manifesto. Pergunte a altura a `groundAt(world, ponto)`; nunca some offset no renderer. Não use árvores, efeitos ou água animada como suporte terrestre. Novos perfis aéreos ou aquáticos exigem contrato explícito antes de habilitar encontros.

Mudanças em suporte, movimento, câmera, spawn ou colisores exigem o workflow validate-grounding. Verifique também seguidores e troca de controle. Não compense erros aumentando sombras ou aplicando deslocamentos globais.
