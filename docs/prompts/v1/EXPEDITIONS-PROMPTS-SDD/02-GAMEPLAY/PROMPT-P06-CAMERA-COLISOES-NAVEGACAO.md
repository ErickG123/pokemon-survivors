# P06 — Câmera, movimento, colisões e navegação

**Pré-requisitos** · P05,P03

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Garantir que o cenário tridimensional seja explorável e navegável com sensação de jogo, em vez de apenas renderizar uma bela cena.
## Implementação da fase
- Implementar controle cinemático com aceleração/desaceleração calibráveis, orientação e movimento relativo à câmera. Configurar volumes por perfil de criatura, ponto de apoio, grounded, rampas, degraus, limites e água. Separar colisão visual e lógica.
- Integrar broadphase espacial e consultas de chão, resolver paredes/deslizamento sem atravessar objetos e evitar jitter. Usar física pesada seletivamente. Criar representação de navmesh ou grid de navegação e pathfinding/steering para IA futura.
- Camera follow com suavização limitada, inclinação, zoom, rotação se validada, limites de mapa, oclusão/transparência de objetos e reset. Preservar legibilidade em elevações e superfícies.
- Criar debug overlays de collider, navmesh, ground probe, rota, spawn e occlusion. Reutilizar metadados gerados pelo Blender; corrigir export ou geometry quando necessário. Água tem plano lógico estável e shader cosmético.
- Preparar variação de corpos terrestres, grandes e voadores com regras explícitas. Definir spawn safe e fallback para posição inválida, com registro do motivo.
## Validação e conclusão
- Testes unitários de sweep/overlap, chão, declive, movimento diagonal, colisão múltipla e conectividade. Fixtures para árvore, pedra, muro, ponte, água, desnível, canto e borda.
- Playwright percorre trilha do mapa real, testa obstáculos, rota alternativa, oclusão, altura de sprite e entrada/saída pelo debug. Capturar frames e corrigir clipping/jitter. Reexecutar três seeds de P03.
- **Critério de aceite.** jogador atravessa apenas áreas permitidas, câmera observa sem tremor permanente e cenário inicial é navegável, com QA de colisão/água e rota real.

## Entrega e continuidade

Registre em `docs/specifications/p06/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
