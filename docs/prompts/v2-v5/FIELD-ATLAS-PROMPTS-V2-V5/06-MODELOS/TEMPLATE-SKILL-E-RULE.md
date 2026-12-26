# Modelo de documentação permanente (adaptar à ferramenta instalada)

## Rule
Propósito; gatilho e escopo; comportamento obrigatório; invariantes; módulos reais e owner; exceções justificadas; comandos verificáveis; regressões disparadas; links para spec/ADR. Sem evidência volátil ou segredos.

## Skill candidata (usar formato reconhecido pela ferramenta, confirmar instalação/descoberta)
```yaml
---
name: field-atlas-feature-sdd
description: Implementar uma feature do jogo com especificação, fronteiras, testes reais e handoff; usar quando uma nova fase é executada.
---
```
Instruções no SKILL.md: quando usar/não usar; leia AGENTS e regras aplicáveis; pré-requisitos; passos concretos com paths/scripts reais; gates e como tratar falhas; entregáveis, atualização de docs; referências e scripts relativos. Valide descoberta e execute tarefa segura de exemplo; se não suportado, manter workflow canônico e declarar não instalada.

## Matriz de encaminhamento
Mudança de campanha → regras campaign-progression + skill campaign-content → G-DOMAIN/IO/E2E.
Mudança de terreno/GLB/sprite → world-grounding + skill world-blender → G-WORLD/VIS e G-GPU quando impactado.
Mudança de protocolo/DB → persistence-online-security + skill online-qa → G-IO/COOP4.
Mudança de estrutura/types → architecture-ddd-clean-code + skill architecture-review → G-CODE/DOMAIN.
