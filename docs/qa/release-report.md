# QA consolidado

## Verificações locais

- PASS para lint, typecheck, testes unitários e build na execução registrada.
- PASS para validação de assets, hashes de sprites, suporte e conectividade dos mundos.
- PASS para integração com PostgreSQL e fluxo E2E de dois clientes até início de sessão.
- PASS para extração cooperativa de dois clientes com reconexão por recarga. Evidência em coop-playthrough.json.
- PASS para playthrough local com objetivo e extração. Evidência em playthrough.png.
- PASS para build Docker, migração, health/ready e smoke do navegador no staging local. Evidência em staging-smoke.json.
- PASS para restauração isolada de backup PostgreSQL. O script compara contagens de migrações, usuários e resultados.

## Gates parciais

Não foi comprovada a expedição cooperativa completa com quatro clientes, perda de rede prolongada ou carga de produção. A revisão visual e o desempenho têm limites descritos em visual-ux-audit.md e grounding-audit.md. A distribuição pública requer revisão de direitos e autorização.

## Reprodução

Consulte README.md para a bateria. O staging é definido em compose.staging.yaml. Com STAGING_DB_PASSWORD configurada, execute docker compose -f compose.staging.yaml up --build -d. Rode node tools/qa-staging.mjs e, no contêiner de staging padrão, powershell -File tools/qa-restore.ps1.
