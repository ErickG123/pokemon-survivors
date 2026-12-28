# Expeditions

Use pnpm workspaces. Preserve the DOM-independent game core and server-authoritative online rewards.

Consulte o [índice de documentação](docs/README.md) e o [índice de prompts](docs/prompts/README.md) antes de localizar contratos ou prompts de fase. Preserve os pacotes históricos e valide links com `node tools/qa-doc-links.mjs` após mover documentos.

Antes de alterar recompensa, item, golpe, missão ou sala cooperativa, leia [progresso, missões e economia](.agents/rules/progress-missions-and-economy.md).

Antes de alterar espécie, encontro, item, drop, efeito, Pokédex, conquista ou incursão, leia [elenco, recompensas e incursões](.agents/rules/roster-loot-and-ventures.md).

Antes de alterar movimento, terreno, câmera, sprites ou interface, leia [.agents/README.md](.agents/README.md) e as regras e checklists correspondentes. Execute os workflows de regressão conforme o impacto. Consulte docs/production/phase-status.md e docs/production/handoff.md para continuidade.

Execute pnpm typecheck, pnpm test, pnpm lint e pnpm build nas alterações de código. Para mudanças de dados ou assets, registre proveniência e valide os arquivos. Nunca publique ou envie assets externamente sem autorização e revisão de direitos.
