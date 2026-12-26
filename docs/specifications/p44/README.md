# P44 — Reconexão, sincronização e robustez de rede

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P44-RECONEXAO-SINCRONIZACAO-LATENCIA.md)

## Objetivo

Melhorar a sensação e confiabilidade do multiplayer com estados de rede previsíveis, sem permitir vantagens indevidas ou perdas de progresso.

## Resultado local

Estado **PARCIAL**. Reconexão por recarga de página validada durante extração cooperativa.

## Continuidade

Perda de pacotes, latência e carga prolongada pendentes.

## Escopo solicitado

- Implementar heartbeat, tempo limite, indicador de conexão, reconexão autenticada e janela de recuperação consistente com regras da expedição. Restaurar snapshot completo, sequência e progresso verificado sem reaplicar comandos antigos.
- Implementar interpolation buffer e, se necessário após medição, previsão local de movimento com reconciliação de snapshots. Corrigir desvio de forma suave dentro de limites, sem aceitar posição/dano do cliente como verdade.
- Definir processamento de latência/jitter, pacotes duplicados/fora de ordem, perda de conexão, mudança de aba e versão incompatível. Não garantir continuidade além da política/ambiente medido.
- Criar harness de teste com latência, jitter, desconexões e falhas de servidor/banco simuladas. Medir RTT, custo de tick, tamanho de snapshot, atraso e divergência.
- Validar regras de retorno, abandono, término quando jogadores caem, recompensa idempotente após reconexão e shutdown controlado. UX clara para status temporário, retry e perda do run quando aplicável.

## Critérios originais

- Testes de protocolo malformado, sequência/ack, reordenação, reconexão/autorização, versões e diagrama de estado. Simular falha de rede e tentativa replay.
- E2E dois contextos com interrupção e retorno, latência injetada, corrida de captura/recompensa e queda do serviço. Comparar divergência e métricas antes/depois.
- **Critério de aceite.** estado converge, reconexão e falhas têm comportamento documentado e visível, sem duplicação e sem perda silenciosa de progresso.
