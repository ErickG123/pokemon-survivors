# P13 — Evolução e progressão de espécies

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P13-EVOLUCOES-PROGRESSAO-PERMANENTE.md)

## Objetivo

Integrar cadeias evolutivas reais, evolução temporária durante a expedição e treinamento permanente com separação clara.

## Resultado local

Estado **PARCIAL**. Cadeias iniciais, evolução em nível e treinamento local.

## Continuidade

Formas adicionais e revisão de progressão pendentes.

## Escopo solicitado

- Usar árvore de evolution-chain e dados de formas, mapear condições suportadas. Registrar equivalências de amizade, nível, item, horário, local e regras especiais quando aplicáveis; condições não implementadas ficam indisponíveis com motivo.
- Definir experiência, níveis temporários, treino/domínio permanente e requisitos de evolução. Determinar efeito sobre atributos/HP atual sem resetar cooldowns ou conceder cura indevida.
- Implementar escolha de evolução ramificada, confirmação quando necessária e transição de espécie/forma preservando identidade, status, inventário/equipe e histórico. Exigir recursos aprovados para o destino e animação/efeito próprio validado.
- Evolução temporária pertence ao run e reverte corretamente na conclusão; evolução permanente só em ação explícita na base/treino. Registrar Pokédex e novas técnicas permitidas sem apagar formas anteriores.
- Criar casos de três famílias piloto se seus recursos e dados estiverem aptos, mais testes de condição complexa com fixtures. Evitar habilitar linhas com cobertura incompleta.

## Critérios originais

- Unitários de chain, evolução simples/alternativa, condição não satisfeita, item consumo único, reversão temporária, preservação de cooldown/HP e save migrável. Testar forma indisponível.
- Playwright evolui criatura durante combate/treino, verifica nova sprite aprovada, stats, técnicas e registro. Reiniciar/run-end e validar diferença temporário/permanente.
- **Critério de aceite.** evoluções e progressão coerentes com dados, efeito visual convincente e consequências persistentes explicitadas.
