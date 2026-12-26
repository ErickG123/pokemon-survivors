# P19 — Exploração e pontos de interesse

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P19-EXPLORACAO-POIS-MINIMAPA-RECURSOS.md)

## Objetivo

Criar razões concretas para explorar além de combater hordas, com descoberta de rotas, objetivos, recursos e locais distintos.

## Resultado local

Estado **PARCIAL**. Ruína, trilha, mapa e extração.

## Continuidade

Recursos e pontos de interesse adicionais pendentes.

## Escopo solicitado

- Modelar POI com ID, tipo, zona, posição/nav anchor, estado, requisitos, interação, recompensa/loot e regra de ativação. Gerar objetos originais no Blender (altar, ruína, ponte, caixa, trilha/sinal) e metadados.
- Implementar descoberta por proximidade/visibilidade, indicação no mini-mapa, registro de área explorada e marcadores de objetivo. Não revelar automaticamente todos os pontos raros; usar pistas claras e opção acessível.
- Implementar coleta de itens e recursos, baús, investigação, passagem desbloqueada e área de refúgio conforme GDD. Controle de inventário, interação contextual e idempotência por POI/run.
- Criar rotas alternativas com risco/recompensa: trilha segura, desvio raro, área de elite, desnível acessível. Criar ajuda de navegação sem transformar mapa em corredor.
- Integrar câmera, IA, clima, diretores e contratos futuros, mantendo interferência controlada. Documentar como incluir POIs no JSON de mundo e testar seeds.

## Critérios originais

- Unitários de estados POI, requisitos, coleta única, descoberta, marcadores e loot não duplicado. Testar localização inválida/fora do mapa.
- E2E visita ruína/baú/trilha alternativa, coleta e verifica mudança de estado e mini-mapa. Screenshots de mapa, caminhos e interação. Teste seeds e navegabilidade.
- **Critério de aceite.** exploração oferece decisões e descobertas funcionais, POIs gerados e renderizados, navegação e recompensas confiáveis.
