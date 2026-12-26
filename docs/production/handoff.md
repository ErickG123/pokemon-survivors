# Continuidade

O protótipo está na árvore local de D:/pokemon-survivors. O remoto origin aponta para ErickG123/pokemon-survivors e a branch é main. O último commit anterior à implementação é 7611c3a. As alterações atuais ainda não foram commitadas.

Leia phase-status.md para o estado de cada gate e .agents/README.md para as regras de manutenção. O jogo local usa Vite, Babylon e IndexedDB. O online usa Fastify, WebSocket e PostgreSQL. O Blender portátil está em .tools e não entra no Git.

## Retomar

1. Instale Node 24 e pnpm 11.17 e execute pnpm install --frozen-lockfile.
2. Para online, inicie docker compose up -d e execute pnpm db:migrate.
3. Rode pnpm dev e pnpm api:dev em terminais separados.
4. Execute a bateria de README.md. Consulte docs/qa para evidências.

## Pendências prioritárias

Concluir gates parciais de phase-status.md em ordem de dependência. Validar grounding em estados adicionais, superfícies sobrepostas e perfis especiais antes de habilitá-los. Ampliar tutorial, catálogo, contratos e mecânicas de chefes. Medir desempenho em hardware alvo e testar sessões cooperativas de quatro clientes e reconexões prolongadas. A extração de dois clientes com reconexão e o restore isolado já passaram.

A distribuição depende de autorização e revisão de direitos. Não houve publicação nem push de implementação.
