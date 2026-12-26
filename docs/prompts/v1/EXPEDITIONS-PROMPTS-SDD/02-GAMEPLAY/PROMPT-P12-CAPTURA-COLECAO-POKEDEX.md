# P12 — Captura, coleção e base da Pokédex

**Pré-requisitos** · P10,P11

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar captura contextual e registro de coleção, distinguindo resultados pendentes de permanentes e criando contratos para persistência futura.
## Implementação da fase
- Definir elegibilidade por espécie/forma, estado/vida, categoria de inimigo, item, raridade, status e local. Fórmula own-game configurável com RNG seeded, limites, tentativa/fuga e feedback. Referenciar dados canônicos disponíveis sem presumir equivalência com jogos oficiais.
- Criar interação F contextual e seleção de Pokébola/item, validação de estoque, alvo, cooldown e resolução. Bloquear captura quando regra do contrato ou chefe não permitir com razão clara.
- Modelar capturas pendentes no run, reserva e promoção para coleção após resultado/extração. A substituição de parceiro usa ponto seguro ou regra explícita. ID único, evitar duplicação e preservar dados da espécie/forma.
- Estruturar Pokédex com visto, derrotado, capturado, forma, raridade, registro de encontros e disponibilidade. Implementar visualização funcional mínima para debug/seleção; UI definitiva P27. Não mostrar espécies indisponíveis como jogáveis.
- Criar dados de estoque e recompensas iniciais, separação de persistência via porta de save (implementação final P32), logs e eventos.
## Validação e conclusão
- Testes de chance/reprodutibilidade, consumo único de item, captura válida/inválida, baixa vida, status, fuga, estado pendente, slot cheio, vitória/derrota e deduplicação.
- E2E enfraquece alvo, captura, consulta registro, é derrotado ou conclui o contrato de teste e verifica consolidação conforme política registrada. Repetir seed e checar erros.
- **Critério de aceite.** captura responsiva, coleção coerente, sem perder criaturas permanentes em derrota, pending vs committed comprovado.

## Entrega e continuidade

Registre em `docs/specifications/p12/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
