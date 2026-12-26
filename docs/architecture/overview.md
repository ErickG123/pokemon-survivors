# Arquitetura efetiva

- packages/game-core contém a simulação de passo fixo, movimento, combate, contratos e eventos. Não depende do navegador.
- packages/game-content contém catálogo, técnicas e referências de sprites. O importador usa uma revisão fixada.
- packages/contracts contém validação e versão do perfil local.
- packages/renderer apresenta o mundo GLB e sprites com Babylon.js.
- apps/web reúne React, IndexedDB, entrada, áudio sintetizado e cliente WebSocket.
- apps/api reúne Fastify, autenticação, salas em memória, simulação autoritativa e PostgreSQL.

O cliente local avança pelo FixedClock. O servidor online recebe comandos limitados, simula a 60 Hz e envia snapshots a cada seis ticks. A sessão online mantém seus resultados no servidor. O perfil offline é independente.

O mundo usa x/z no plano e y vertical. O Blender exporta glTF Y-up com x preservado e z igual ao negativo do y do Blender. Os manifestos armazenam limites, colisores e pontos de interesse. As cenas principais são pré-geradas por seed.

O processo de sala mantém sessões em memória. Reiniciar a API encerra sessões em andamento. Escala horizontal, persistência de salas e failover exigem trabalho adicional.
