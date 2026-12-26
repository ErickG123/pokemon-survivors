# V6.1 (P124) — Roteiro de Validação em GPU Física (Windows)

## 1. Estado atual (Headless / Software)

- Ambiente automatizado desta sessão executou `pnpm qa:performance` em **Chromium SwiftShader (`1280x720`)**:
  - `0` entidades: `p50 = 116.6 ms`, `p95 = 266.6 ms`
  - `50` entidades: `p50 = 100.0 ms`, `p95 = 116.7 ms`
  - `100` entidades: `p50 = 116.7 ms`, `p95 = 133.3 ms`
  - `200` entidades: `p50 = 116.7 ms`, `p95 = 133.4 ms`
  - `400` entidades: `p50 = 133.3 ms`, `p95 = 150.0 ms`
  - Erros de console/página: `0`
- **Classificação do gate `GPU`:** `PARCIAL` (SwiftShader não certifica desempenho em GPU física dedicada).

## 2. Como executar em GPU física no Windows

1. Inicie a API e o frontend em build de produção:
   ```powershell
   pnpm build
   pnpm api:dev
   pnpm --filter @expeditions/web preview --port 5173
   ```
2. Abra `http://127.0.0.1:5173` no Chrome/Edge com aceleração de hardware ativa (`chrome://gpu` deve indicar `WebGL2: Hardware accelerated` e o nome real da GPU, não `SwiftShader`).
3. Meça em `1920x1080` e `1366x768`:
   - Menu animado inicial.
   - Base Âmbar, Floresta de Âmbar, Porto das Marés, Vila da Caldeira e Observatório Esquecido.
   - Horda com 50/100/200/400 entidades e combate intenso (técnicas, esquiva, captura, drops).
   - 10 trocas consecutivas de região / retorno ao menu sem aumento contínuo de memória.
4. Registre `p50`/`p95` de frame time (meta `<= 16.7 ms` / `60 FPS`), vendor/renderer real e screenshots em `docs/qa/v6.1/`.
