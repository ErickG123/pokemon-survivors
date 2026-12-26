# P19 — Exploração e pontos de interesse

**Pré-requisitos** · P15,P18

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar razões concretas para explorar além de combater hordas, com descoberta de rotas, objetivos, recursos e locais distintos.
## Implementação da fase
- Modelar POI com ID, tipo, zona, posição/nav anchor, estado, requisitos, interação, recompensa/loot e regra de ativação. Gerar objetos originais no Blender (altar, ruína, ponte, caixa, trilha/sinal) e metadados.
- Implementar descoberta por proximidade/visibilidade, indicação no mini-mapa, registro de área explorada e marcadores de objetivo. Não revelar automaticamente todos os pontos raros; usar pistas claras e opção acessível.
- Implementar coleta de itens e recursos, baús, investigação, passagem desbloqueada e área de refúgio conforme GDD. Controle de inventário, interação contextual e idempotência por POI/run.
- Criar rotas alternativas com risco/recompensa: trilha segura, desvio raro, área de elite, desnível acessível. Criar ajuda de navegação sem transformar mapa em corredor.
- Integrar câmera, IA, clima, diretores e contratos futuros, mantendo interferência controlada. Documentar como incluir POIs no JSON de mundo e testar seeds.
## Validação e conclusão
- Unitários de estados POI, requisitos, coleta única, descoberta, marcadores e loot não duplicado. Testar localização inválida/fora do mapa.
- E2E visita ruína/baú/trilha alternativa, coleta e verifica mudança de estado e mini-mapa. Screenshots de mapa, caminhos e interação. Teste seeds e navegabilidade.
- **Critério de aceite.** exploração oferece decisões e descobertas funcionais, POIs gerados e renderizados, navegação e recompensas confiáveis.

## Entrega e continuidade

Registre em `docs/specifications/p19/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
