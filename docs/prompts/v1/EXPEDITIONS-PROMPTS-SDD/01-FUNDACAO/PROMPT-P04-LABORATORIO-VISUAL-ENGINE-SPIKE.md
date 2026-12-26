# P04 — Laboratório visual e spike de engine

**Pré-requisitos** · P01,P02,P03

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar uma ferramenta permanente de desenvolvimento para validar arte, animação, escala, câmera, ataques, efeitos e desempenho. Confirmar a adequação da engine antes de ampliar o jogo.
## Implementação da fase
- Construir laboratório acessível em desenvolvimento com seletores por espécie/forma, animação, direção, mapa, objeto, qualidade gráfica e seed. Expor manifest, pivot, escala do sprite, bounding box, hitbox, frames e créditos.
- Implementar preview em movimento com câmera inclinada, billboard direcional baseado na orientação mundial, sombra de contato, nearest filtering quando adequado e adaptação de largura/altura sem deformar criaturas. Tratar corretamente voadores, quadrúpedes e tamanhos distintos.
- Integrar cenário gerado por Blender, trocar variantes, testar elevação, água estável, oclusão e materiais. Criar painel de comparação de poses/direções e screenshots.
- Preparar fixtures de VFX agnósticos ao combate (projétil, feixe, impacto, área, golpe e efeito elétrico/água/fogo original) para avaliar legibilidade. Separar fixtures de lógica de combate futura.
- Instrumentar frame time p50/p95, FPS, draw calls, densidade e qualidade. Ensaiar 50/100/200/400 atores com render representativo, usar pooling/atlas/instancing quando medição justificar. Testar WebGL2; considerar WebGPU opcional com feature detection e comparação.
## Validação e conclusão
- Playwright abre laboratório, troca espécie/forma válida, animações/direções, carrega GLB, ativa VFX, aumenta densidade e coleta erros/métricas. Capturar e revisar screenshots reais em resoluções diferentes.
- Registrar resultados medidos e decisões de engine/câmera, limitação do hardware e cobertura do elenco. Corrigir sprites flutuando, recortados ou invertidos, sombras incoerentes e tremores. Não presumir que GPU virtual reproduz a máquina do usuário.
- **Critério de aceite.** laboratório funcional, visual de referência aprovado tecnicamente com evidências, benchmark inicial e ADR atualizado. Ativar somente recursos validados.

## Entrega e continuidade

Registre em `docs/specifications/p04/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
