# ADR 005 — Terreno unificado e pipeline de renderização V3

- **Status:** Aceito (2026-12-26)
- **Contexto:** a malha tinha relevo, o apoio lógico era plano, a água não bloqueava e o minimapa era redesenhado à mão. Quatro fontes descreviam o mesmo chão. O renderer concentrava cena, sprites e efeitos em um arquivo, com uma malha por efeito.
- **Decisão:**
  1. O gerador (`tools/blender/`) é a única fonte. `terrain.py` define a altura; a mesma grade vira malha, textura pintada, minimapa e o campo `terrain` do manifesto (1 m por célula, passo de 4 cm, um caractere por célula).
  2. `packages/game-core/src/grounding.ts` interpola nas mesmas diagonais da malha. `groundAt` responde ao apoio e `submerged` ao bloqueio. `decks` descreve pontes e píeres, inclusive a curvatura.
  3. Geometria estática fundida em uma malha por mundo, cor por vértice e peso de balanço no canal alfa. Sombras das peças são pintadas no chão.
  4. `packages/renderer/src/` dividido em `shaders.ts`, `actors.ts`, `fx.ts`, `combat-fx.ts` e `index.ts`. Todos os efeitos saem em um lote. Sequências de captura e evolução são guiadas pelo tick do núcleo.
  5. Contenção na captura é estado da criatura (`containedUntil`), não da sessão, para suportar tentativas simultâneas no coop.
- **Consequências:** mundos sem `terrain` (pista de apoio e fixtures) mantêm o comportamento anterior. `Run`, `Actor` e `Event` ganharam campos opcionais; saves e protocolo v1 continuam válidos. GLBs têm de 2,4 a 5,7 MB. Nenhuma dependência nova.
