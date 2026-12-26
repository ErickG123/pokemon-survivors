# Política de Encontros (P54A) e Fronteira de HUD (P64A)

- **EncounterPolicy (`packages/game-content/src/encounters.ts`):** única fonte autorizada para seleção de encontros normais e autorização de encontros exclusivos. Espécies lendárias, míticas, desconhecidas ou marcadas como especiais (`restrictedSpecies`) nunca entram no pool normal, inclusive em fallback, ondas ou modos endless.
- **HUD e Preparação (`apps/web/src`):** o HUD apenas projeta o estado do `Run` e emite comandos reais (`Command`). Não calcula dano, não inventa atributos ou cooldowns, e não oculta o CTA principal atrás de scroll em 1366×768, 1920×1080 ou 1024×768.
