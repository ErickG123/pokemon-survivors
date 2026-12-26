# P13 — Evolução e progressão de espécies

**Pré-requisitos** · P12,P02

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Integrar cadeias evolutivas reais, evolução temporária durante a expedição e treinamento permanente com separação clara.
## Implementação da fase
- Usar árvore de evolution-chain e dados de formas, mapear condições suportadas. Registrar equivalências de amizade, nível, item, horário, local e regras especiais quando aplicáveis; condições não implementadas ficam indisponíveis com motivo.
- Definir experiência, níveis temporários, treino/domínio permanente e requisitos de evolução. Determinar efeito sobre atributos/HP atual sem resetar cooldowns ou conceder cura indevida.
- Implementar escolha de evolução ramificada, confirmação quando necessária e transição de espécie/forma preservando identidade, status, inventário/equipe e histórico. Exigir recursos aprovados para o destino e animação/efeito próprio validado.
- Evolução temporária pertence ao run e reverte corretamente na conclusão; evolução permanente só em ação explícita na base/treino. Registrar Pokédex e novas técnicas permitidas sem apagar formas anteriores.
- Criar casos de três famílias piloto se seus recursos e dados estiverem aptos, mais testes de condição complexa com fixtures. Evitar habilitar linhas com cobertura incompleta.
## Validação e conclusão
- Unitários de chain, evolução simples/alternativa, condição não satisfeita, item consumo único, reversão temporária, preservação de cooldown/HP e save migrável. Testar forma indisponível.
- Playwright evolui criatura durante combate/treino, verifica nova sprite aprovada, stats, técnicas e registro. Reiniciar/run-end e validar diferença temporário/permanente.
- **Critério de aceite.** evoluções e progressão coerentes com dados, efeito visual convincente e consequências persistentes explicitadas.

## Entrega e continuidade

Registre em `docs/specifications/p13/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
