# P15 — Sistema de mapas e geração procedural

**Pré-requisitos** · P06,P03,P09

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Construir mapas 3D navegáveis e variados utilizando a biblioteca modular gerada pelo Blender, com regras de montagem controladas por seed.
## Implementação da fase
- Definir WorldDefinition/RegionManifest, módulos de terreno, chunks ou zonas, conexões de altura e camadas de geometria/colisão/navegação/decoração. Integrar fontes do pipeline Blender e configs de spawn/POI.
- Implementar gerador seeded que conecta origem, zonas, objetivos e saídas, respeitando largura de passagem, declive, pontos de câmera e área de combate. Preferir composição de módulos e layouts coerentes, com variações em elementos e rotas.
- Criar validação estrutural antes de disponibilizar mapa: geometria existente, referência válida, conexão navegável, origem/saída acessíveis, overlap crítico, spawn seguro e transição de altura/água.
- Integrar ao runtime carregamento por manifest, cache, loading progress, culling/reuso, liberação e troca de região. Não baixar assets por requisição por entidade.
- Produzir mapa piloto de floresta refinado e três variações reproduzíveis. Garantir coerência visual e espaço para equipe/hordas. Codex deve regenerar elementos via Blender/scripts e revisar previews.
## Validação e conclusão
- Property/integration tests em conjunto amplo de seeds (ex.: 50–100 representações lógicas), testar conectividade, spawns e limites; validar fisicamente amostras representativas do mapa renderizado.
- E2E percorre início, objetivos e saídas em mapas por seed; testa troca de região, recuperação de carga inválida, memória e geometria/colisão. Screenshots revisados de áreas principais.
- **Critério de aceite.** geração reproduzível com layouts válidos e visual consistente, integração completa Blender–renderer–core, sem perda de navegabilidade.

## Entrega e continuidade

Registre em `docs/specifications/p15/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
