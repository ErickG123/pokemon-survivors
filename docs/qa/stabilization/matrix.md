# Matriz funcional — V6.2

Situação em 27/12/2026. **Funcional** = seguido da entrada ao efeito e à persistência, com teste. **Parcial** = funciona com o limite descrito. **Não suportado** = não existe no jogo e a tela não promete. **Não verificado** = sem evidência.

| Área | Situação | Evidência ou limite |
|---|---|---|
| Menu, configurações, teclas, exportar e importar save | Funcional | `menu-navigation`, `save-and-reload` |
| Seleção de região, modo, contrato e missão | Funcional | E2E ST02 |
| Campanha local, Cap. 1 jogado de ponta a ponta | Funcional | `full-campaign-playthrough` |
| Campanha local, Cap. 2 a 5 | Parcial | Regra testada para todos; Cap. 2 jogado por robôs em cooperação; Cap. 3 a 5 nunca jogados em sequência |
| Treino, Defesa, Guardiões | Funcional | `alternative-modes`, testes ST11 |
| Sem fim | Parcial | Só termina em derrota ou abandono: não paga créditos, rende um quarto da pesquisa |
| Desafios pós-campanha | Funcional na regra | Bônus antes nunca pago; agora pago uma vez. Não jogados até o fim |
| Tutorial e lições | Parcial | Dicas reagem ao jogo; as lições do manual são marcadas pelo próprio jogador |
| Mapa e minimapa | Funcional | Walkthrough dos sete mapas |
| Raridade, habitat, clima e horário dos encontros | Funcional | `encounters.test.ts`; relatório de habitat lê a mesma tabela |
| Combate, esquiva, auto-ataque, captura, evolução | Funcional | Unitários e E2E |
| Golpes: aprender, equipar, usar | Funcional | Unitário por golpe e E2E ST06 |
| Quatro golpes ativos | Não suportado | Uma técnica por criatura |
| Passivas das linhas jogáveis | Funcional | Teste com e sem a passiva para cada uma |
| Kleavor e Basculegion na equipe | Não suportado | Regras existem, mas nenhum modo permite obtê-los |
| Loja, estoque, mochila, venda | Funcional | Unitários, integração e E2E de economia |
| Pesquisa: relatórios e estudo | Funcional | Unitários e E2E |
| Clínica | Funcional | Preparo clínico; a vida já começa cheia em toda saída |
| Prédios da Base Âmbar em 3D | Não suportado | Serviços só pelo menu; não há interiores |
| Conquistas | Parcial | Liberadas por fatos reais; o selo não dá vantagem |
| Conta, sala, prontidão, escolha de sessão | Funcional | Integração e E2E `online` |
| Cooperação: mapas, campanha, itens, golpes, melhorias | Funcional | `qa:coop:protocol` com 2 e 4; navegadores com 2 e 4 |
| Cooperação em Defesa e Guardiões | Parcial | Liberada e validada no núcleo; não jogada até o fim por dois clientes |
| Troca de controle em cooperação | Não suportado | Cada jogador tem uma criatura; o botão não aparece |
| Queda e reconexão | Funcional | Os quatro testes acima |
| Recuperação de senha | Não suportado | A tela não oferece |
| Ranking e desafio diário | Parcial | Ranking geral passou a contar só Expedição; sem auditoria de abuso |
| Som | Parcial | Sintético e simples, não revisado |
| Leitor de tela | Não verificado | Nomes acessíveis usados pelos testes; sem teste com pessoa |
| GPU física, Windows | Não verificado | [Roteiro](../v6.1/gpu-runbook.md) |
| Jogabilidade avaliada por pessoas | Não verificado | [Roteiro](../v6.1/playtest-script.md) |

## Divergência deixada para decisão

`world-graph.ts` diz que a Trilha Norte e o Porto das Marés só abrem após os capítulos 1 e 2. A tela sempre deixou os dois livres em contrato livre. A V6.2 manteve o comportamento atual, no solo e no coop, para não trancar quem já joga lá. A lista em vigor é `playableWorlds`.
