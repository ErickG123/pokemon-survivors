# ADR 007 — Golpes com tempo, captura em etapas e selvagens com estado

- **Status:** Aceito (2026-12-27)
- **Contexto:** dano, desfecho da captura e reação dos selvagens aconteciam no tick da intenção. A apresentação encenava depois um resultado já gravado. Ver [baseline](../../qa/v7/baseline.md).
- **Decisão:**
  1. `strike` registra a intenção (`Actor.action`) e gasta a recarga. `advanceActions` executa o golpe no tick marcado. Projéteis são entidades (`Run.shots`) com posição, parede e fim. Preparação, golpe e acerto levam o mesmo `cast`.
  2. A captura vira `Attempt`: recusa sem custo; aceite gasta uma esfera e contém o alvo; o sorteio só acontece no tick `resolve`. O motivo exibido no HUD e o usado pela regra saem da mesma função, `captureCheck`.
  3. Cada selvagem tem uma mente (`idle`, `alert`, `hunt`, `return`) e um perfil de luta em `content/foes.ts`. O caminho vem de um campo de passos calculado por célula de destino, função pura do mundo: o cache não muda o resultado.
  4. Visão (`sees`) vale igualmente para golpe, projétil, captura e percepção. Sólidos com menos de 0,5 m de raio e a base da relíquia não barram.
  5. Risco da região escala vida e dano dos selvagens. A tela mostra o mesmo número.
  6. Pontos de interação nascem no gerador, junto com o mapa, e usam malhas próprias em `interactives.glb`. O estado fica em `Run.opened`.
- **Consequências:** `worldVersion` 5; o cliente recusa sessão com servidor de versão diferente. Saves não mudam. `captureSuspend` deixou de existir. O snapshot omite `mind`. As malhas dos sete cenários continuam idênticas byte a byte.
