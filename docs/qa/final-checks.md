# Verificação final

Ambiente local Windows, Node 24, pnpm 11.17, Chromium 161 com SwiftShader, Blender 5.2.5 e PostgreSQL 17.

- PASS em lint, typecheck, build, format e 23 testes unitários.
- PASS em validação de quatro mundos, pista Blender e 36 animações.
- PASS em integração PostgreSQL e três testes Playwright.
- PASS na expedição local com captura e extração. Veja local-playthrough.json.
- PASS na extração cooperativa com dois clientes e recarga de um cliente. Veja coop-playthrough.json.
- PASS no build Docker e smoke do staging local. Veja staging-smoke.json.
- PASS na restauração isolada com dados de resultados verificados. Uma tentativa durante atividade concorrente encontrou contagens divergentes. O script passou a verificar também as contagens da origem antes e depois do backup. A repetição passou com 2 migrações, 12 usuários e 10 resultados.

## Limites

Os testes não comprovam quatro clientes simultâneos, perda de pacotes prolongada, operação contínua ou meta de 60 FPS em hardware alvo. A revisão de grounding usa uma âncora estimada pelas sombras de origem. A revisão anatômica de todo o elenco permanece aberta.

Os gates completos estão em ../production/phase-status.md. O staging é local e nenhuma publicação externa foi realizada.
