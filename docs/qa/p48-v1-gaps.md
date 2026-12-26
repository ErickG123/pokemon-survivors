# P48 — Fechamento de lacunas V1 (G-COOP4, G-GPU, G-VIS)

## 1. Cooperação 4 jogadores (`G-COOP4`)
- **Executado:** `node tools/qa-coop4.mjs` (`pnpm qa:coop4`) com 4 contextos independentes do Chromium contra a API Fastify/WebSocket e PostgreSQL (`expeditions-postgres`).
- **Resultado:** PASS para extração completa com 4 clientes, reconexão de cliente 2 no meio da partida e validação de conclusão em todos os 4 clientes (`docs/qa/coop4-playthrough.json`, `ticks: 3645`, `credits: 30`, `research: 75`, `errors: []`).
- **Pendência restante:** Soak contínuo de 90 minutos com injeção de perda de pacotes/latência (tratado em P86).

## 2. Benchmark e GPU (`G-GPU`)
- **Executado:** `node tools/benchmark.mjs` (`pnpm qa:performance`) no laboratório com 0, 50, 100, 200 e 400 instâncias (`docs/qa/benchmark.json`).
- **Ambiente:** Chromium 161 com SwiftShader (software WebGL2, 1280×720).
- **Resultados (ms/frame):**
  - 0 instâncias: p50 = 200 ms, p95 = 250 ms
  - 50 instâncias: p50 = 183.3 ms, p95 = 350 ms
  - 100 instâncias: p50 = 216.6 ms, p95 = 250 ms
  - 200 instâncias: p50 = 233.2 ms, p95 = 466.7 ms
  - 400 instâncias: p50 = 316.6 ms, p95 = 400 ms
- **Limitação explícita:** Sem GPU física nesta sessão headless; a meta de 60 FPS (16.7 ms) em hardware alvo permanece **PARCIAL** até medição em GPU física.

## 3. Revisão visual (`G-VIS`)
- **Executado:** `pnpm test:e2e` (`tests/e2e/visual.spec.ts`) e captura de baseline `docs/qa/evidence/v2-hud-before/`.
- **Defeitos confirmados para V2 (P64A):** Botão principal da preparação cortado em 1366×768 e cabeçalho/rodapé persistentes ocupando viewport durante gameplay.
