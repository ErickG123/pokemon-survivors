# P41 — Servidor autoritativo e protocolo realtime

**Pré-requisitos** · P40,P05,P22

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Executar uma simulação real-time no servidor usando o núcleo de regras compartilhado e receber comandos validados, preparando sessões online.
## Implementação da fase
- Definir topology: API HTTP para identidade/catálogo/perfil/sessão e realtime via WebSocket ou biblioteca de salas validada em spike. Reutilizar game-core independente de DOM. Versionar protocolo e catálogo, documentar handshake.
- Implementar sessão com tick fixo, relógio servidor, RNG seed, estado, snapshots/eventos, inputs com seq/timestamps limitados e ack. Não receber dano, HP, captura, loot, versão ou inventário como valor autoritativo do cliente.
- Implementar validação de comandos, cooldown/rate limit, autorização de membro, bounds e estado de sessão. Serializar mensagens com tamanho e tipo limitados. Tratar versão incompatível, desconexão e shutdown.
- Criar client adapter de online, consumir snapshots e interpolar apresentação. Começar com uma sessão dev reproduzível com um ou dois clientes de teste, sem depender de lobby definitivo.
- Integrar resultado de run verificado com ledger transacional de P39 e identificação única. Logs técnicos, métricas de tick/snapshot/latência e segurança; definir limites de concorrência medidos.
## Validação e conclusão
- Integração com servidor real, client fake/test driver e navegador quando possível: handshake, movimento, ataques, comandos inválidos/duplicados, adulteração, desync e shutdown.
- Testar simulação de sessão com dois clientes, verificar estado convergente, evento de dano/recompensa decidido pelo servidor e custo de tick. Documentar capacidade e limitações.
- **Critério de aceite.** núcleo roda de fato no servidor, estado verificado e protocolo versionado, cliente não consegue impor recompensa/dano.

## Entrega e continuidade

Registre em `docs/specifications/p41/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
