# P64A — Auditoria Visual do Redesign de HUD e Preparação

- **Evidências Antes:** `docs/qa/evidence/v2-hud-before/` (`preparation-1366.png`, `exploration-1366.png`, `combat-1366.png`)
- **Evidências Depois:** `docs/qa/evidence/v2-hud-after/` (`preparation-1366.png`, `exploration-1366.png`, `combat-1366.png`, `game-1920.png`, `game-1024.png`, `pause.png`)
- **Correções verificadas em screenshot:**
  1. Remoção do cabeçalho e rodapé persistentes durante `hub` e `game`, liberando 100% do viewport 3D.
  2. Preparação de expedição redesenhada em `ExpeditionPreparation.tsx` com cards de região, pills de modo/contrato/missão, abas (`Expedição`, `Base & Serviços`, `Desafios`) e CTA principal fixo (`prepFooter`) visível sem cortes em 1366×768, 1920×1080 e 1024×768.
  3. HUD compacto em `HudRoot.tsx` com status da equipe + barra de XP no topo esquerdo, barra de chefe + dicas dispensáveis no topo centro, contrato + minimapa recolhível no topo direito e barra de ações central inferior vinculada a cooldowns reais e contadores de esferas.
- **Teste E2E:** `tests/e2e/v2-hud-manual.spec.ts` (PASS).
