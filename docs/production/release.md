# Release técnico e operação

O estado é de protótipo técnico local. A publicação externa permanece sem autorização. Revise direitos de cada contribuição e dos materiais de Pokémon antes de qualquer distribuição.

## Staging

Defina STAGING_DB_PASSWORD com caracteres seguros para URL. Execute `docker compose -f compose.staging.yaml up --build -d`. Confira http://localhost:8080/health e /ready. O serviço migrate executa migrações antes da API. Em implantação real configure STAGING_ORIGIN, STAGING_NODE_ENV=production, TLS e proxy WebSocket. O cookie seguro exige HTTPS.

## Backup e restauração

Use pg_dump no banco de origem e pg_restore em banco isolado. Verifique schema_migrations, perfis e resultados antes de promover. Não execute restauração destrutiva sobre a base ativa. O ensaio isolado passou em PostgreSQL 17 com `powershell -File tools/qa-restore.ps1`.

## Retorno

Preserve a imagem anterior e o backup. Reimplante a versão compatível com o esquema atual. Migrações futuras precisam de estratégia explícita de reversão. Salas em memória serão encerradas ao reiniciar a API.

## Limitações

O bundle principal é grande, o benchmark por software não atingiu 60 FPS e faltam testes prolongados de rede e carga. A matriz de direitos e os gates de qualidade constam em phase-status.md.
