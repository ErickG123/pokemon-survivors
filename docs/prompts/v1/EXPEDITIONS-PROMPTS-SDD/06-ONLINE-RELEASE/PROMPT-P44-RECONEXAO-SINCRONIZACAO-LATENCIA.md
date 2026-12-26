# P44 — Reconexão, sincronização e robustez de rede

**Pré-requisitos** · P43

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Melhorar a sensação e confiabilidade do multiplayer com estados de rede previsíveis, sem permitir vantagens indevidas ou perdas de progresso.
## Implementação da fase
- Implementar heartbeat, tempo limite, indicador de conexão, reconexão autenticada e janela de recuperação consistente com regras da expedição. Restaurar snapshot completo, sequência e progresso verificado sem reaplicar comandos antigos.
- Implementar interpolation buffer e, se necessário após medição, previsão local de movimento com reconciliação de snapshots. Corrigir desvio de forma suave dentro de limites, sem aceitar posição/dano do cliente como verdade.
- Definir processamento de latência/jitter, pacotes duplicados/fora de ordem, perda de conexão, mudança de aba e versão incompatível. Não garantir continuidade além da política/ambiente medido.
- Criar harness de teste com latência, jitter, desconexões e falhas de servidor/banco simuladas. Medir RTT, custo de tick, tamanho de snapshot, atraso e divergência.
- Validar regras de retorno, abandono, término quando jogadores caem, recompensa idempotente após reconexão e shutdown controlado. UX clara para status temporário, retry e perda do run quando aplicável.
## Validação e conclusão
- Testes de protocolo malformado, sequência/ack, reordenação, reconexão/autorização, versões e diagrama de estado. Simular falha de rede e tentativa replay.
- E2E dois contextos com interrupção e retorno, latência injetada, corrida de captura/recompensa e queda do serviço. Comparar divergência e métricas antes/depois.
- **Critério de aceite.** estado converge, reconexão e falhas têm comportamento documentado e visível, sem duplicação e sem perda silenciosa de progresso.

## Entrega e continuidade

Registre em `docs/specifications/p44/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
