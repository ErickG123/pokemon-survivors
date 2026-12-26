# P11 — Atributos, tipos, status e sinergias elementais

**Pré-requisitos** · P07,P10,P02

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Dar identidade mecânica às espécies e tipos, com dados canônicos referenciados e regras próprias de balanceamento real-time.
## Implementação da fase
- Converter HP, ataque, defesa, velocidade, atributos especiais, tamanho/peso em parâmetros configuráveis de jogo. Documentar fórmulas e unidades, limites e arredondamento. Separe snapshot PokéAPI de overrides e perfis de classe.
- Implementar matriz de relações de tipo por dados da PokéAPI, combinar dois tipos com regras explícitas, imunidades e bônus conforme design. Não copiar dano de qualquer jogo existente como regra implícita.
- Implementar status e resistências (poison, burn, slow/freeze, stun, shield, heal, etc.) com duração, stack, refresh, cooldown interno, fonte e regras de dissipação. Definir interação entre status e troca/derrota/evolução.
- Criar sistema de reações ambientais limitado e parametrizado: água+eletricidade, água+gelo, fogo em vegetação seca e eventos de objetos frágeis conforme GDD, com telegráfico, limites de propagação e segurança para desempenho.
- Criar painel de debug de dano/status, tabelas de técnicas e exemplos de papéis de equipe. Testar combinações e evitar multiplicadores infinitos ou status que impeçam o controle sem contrapartida.
## Validação e conclusão
- Testes de matriz, combinações, imunidade, fórmula, clamp, cooldown, stack, dano contínuo, término e reação ambiental. Casos de HP 0, tipos ausentes e conteúdo inválido.
- Cenário de testes com 3 perfis de criaturas e efeitos combinados. Capturar evidência de sincronia VFX/status e métricas de balanceamento.
- **Critério de aceite.** tipos e atributos reais do catálogo influenciam combate, efeitos próprios documentados, sem loops/explosões de multiplicadores.

## Entrega e continuidade

Registre em `docs/specifications/p11/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
