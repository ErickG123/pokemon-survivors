# Field Atlas · Expeditions

Protótipo web de expedições com equipe, combate, captura e extração. Projeto de estudo não comercial e não oficial. Consulte [direitos](docs/legal/inventory.md) antes de distribuir.

## Executar localmente

Requisitos de desenvolvimento são Node.js 24, pnpm 11.17 e um navegador com WebGL2.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abra http://127.0.0.1:5173 . A expedição local funciona sem API ou PokéAPI em tempo de execução. Na base escolha região, modo, contrato e equipe. WASD move, clique ataca, 1 usa técnica, Espaço esquiva, F interage, R captura e Q/E troca. Tab abre o mapa e Esc pausa. As teclas configuráveis aparecem nas opções.

## Cooperação local

Com Docker disponível, execute os comandos abaixo em terminais separados quando necessário.

```sh
docker compose up -d
pnpm db:migrate
pnpm api:dev
pnpm dev
```

Acesse Cooperação e crie contas de teste. O anfitrião cria a sala, os demais entram pelo código e todos confirmam prontidão. A API escuta na porta 3174. O Vite encaminha as requisições e WebSockets.

Neste ambiente de trabalho, o PostgreSQL de desenvolvimento já está ativo no contêiner `expeditions-postgres`, na porta 55432. Enquanto ele estiver ativo, pule `docker compose up -d` para evitar conflito de porta. O staging usa outro projeto Compose e outro volume.

## Verificação

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm assets:validate
pnpm qa:sprites
pnpm qa:grounding
pnpm qa:world
pnpm test:integration
pnpm test:e2e
```

Com a API e o Vite ativos, `pnpm qa:playthrough` executa uma expedição local e `pnpm qa:coop` verifica uma extração com dois clientes e reconexão. O teste cooperativo cria contas de teste no banco de desenvolvimento.

Integração exige PostgreSQL migrado. E2E exige Chromium do Playwright e API disponível. Instale o navegador com `pnpm exec playwright install chromium`. Com o jogo aberto em desenvolvimento, `pnpm qa:visual` captura o fluxo e `pnpm qa:performance` mede a cena de laboratório. `pnpm qa:ux` verifica navegação e resoluções.

## Blender

```sh
pnpm blender:setup
pnpm blender:doctor
pnpm world:generate -- --all
pnpm track:generate
pnpm assets:validate
```

O bootstrap portátil é para Windows x64. Em outras plataformas configure BLENDER_EXECUTABLE. O pipeline gera arquivos em assets/generated. `--all` regenera os sete mundos e publica GLB, minimapa e manifesto; `--biome coast --seed 23456` gera apenas um. BLENDER_EXECUTABLE também aceita um Python com o pacote `bpy` 5.2.5. Com `pnpm dev` ativo, `pnpm assets:cards` refaz as vistas dos cartões de região.

## Documentação

Comece pelo [índice de documentação](docs/README.md) ou pelo [índice de prompts](docs/prompts/README.md).

- [Estado P00–P46](docs/production/phase-status.md)
- [Continuidade](docs/production/handoff.md)
- [Arquitetura](docs/architecture/overview.md)
- [Direção visual](docs/design/visual-direction.md)
- [Auditoria de apoio](docs/qa/grounding-audit.md)
- [Auditoria de interface](docs/qa/visual-ux-audit.md)
- [Release técnico](docs/production/release.md)
- [Regras para agentes](.agents/README.md)

## Staging local

Defina STAGING_DB_PASSWORD com uma senha URL-safe e execute `docker compose -f compose.staging.yaml up --build -d`. O serviço fica em http://localhost:8080 . Para HTTPS, configure a origem pública e STAGING_NODE_ENV=production atrás de um proxy TLS. Veja o runbook de release. Nenhum serviço foi publicado externamente.
