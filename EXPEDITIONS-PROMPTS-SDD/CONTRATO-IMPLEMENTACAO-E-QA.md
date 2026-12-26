# Contrato comum de implementação, SDD e qualidade

Este contrato acompanha todas as fases. Adapte convenções ao repositório existente e preserve decisões aprovadas, sem adicionar burocracia que impeça a evolução prática.

## Produto e limites

O jogo é um action RPG de expedições com personagens Pokémon representados por recursos que tenham uso autorizado, ambientes 3D originais, pressão de hordas, combate híbrido, captura, evolução, equipe, objetivos e extração. A base persistente organiza preparação e coleção. O núcleo deve ser reutilizado pelos modos de jogo e no servidor autoritativo quando isso for tecnicamente apropriado.

A PokéAPI fornece dados disponíveis para importação e normalização, com cache e versões. PMD SpriteCollab e PokéAPI Sprites são fontes a avaliar com proveniência por recurso. Respeite a licença das contribuições e os direitos subjacentes. Não trate a disponibilidade pública como licença, não extraia recursos do PokéBonk nem reconstrua seus mapas, interface, modelos, efeitos exclusivos ou música. Produza ambientes, interface e VFX próprios ou use componentes com autorização compatível. Nenhuma parte da entrega deve implicar licença comercial não existente. Projeto experimental sem monetização enquanto os direitos necessários não forem obtidos. Nunca obtenha ou reproduza gravações/músicas protegidas de jogos. Use trilhas originais e sons autorizados.

## Stack e métodos

- TypeScript strict. React + Vite para UI e Babylon.js como renderizador 3D proposto, com WebGL2 inicial e WebGPU opcional validado. Validar escolhas no spike e registrar ADR, especialmente qualquer mudança fundamentada.
- pnpm workspaces, Node.js LTS compatível, lockfile e scripts claros. Use versões estáveis realmente disponíveis, conferidas em documentação oficial; não invente pacotes, APIs ou versões.
- Simulação independente do DOM, renderer, React e backend. Estado de UI selecionado em baixa frequência, sem fazer toda a UI renderizar a cada tick.
- Blender oficial LTS portátil, execução headless com bpy e pipeline programático. Não exigir modelagem manual. Gere assets, exporte GLB, carregue no jogo, faça previews e corrija problemas visuais.
- Fastify + Node TS e PostgreSQL quando a etapa online chegar. WebSocket ou camada de sessões escolhida após spike. Servidor autoritativo para combate, progressão e recompensas online.
- ESLint, Prettier, TypeScript, Vitest e Playwright. CI com typecheck separado do build, lint, testes, build e relatórios. Convenções existentes de commits e documentação. Não provisione infraestrutura paga por conta própria.

## Protocolo de fase

1. Leia os documentos e a implementação atual. Registre a hipótese que está validando, pré-requisitos, e critérios.
2. Implemente incrementalmente a feature e seus testes. Use interfaces e dados existentes quando forem coerentes.
3. Execute scripts, teste integração real e aplique correções. Preserve compatibilidade de saves, conteúdo versionado e API onde já existirem.
4. Se houver UI/render/gameplay, inicie o jogo, execute o fluxo real com Playwright ou driver do projeto, capture screenshots e traces apropriados. Inspecione os resultados, faça ajustes e registre evidências. Evite testes puramente via DOM quando é necessário comprovar que algo foi renderizado/movido/colidiu.
5. Atualize documentação, release notes locais, estado da fase e continuidade. Relate decisões, comandos, ambiente, métricas reais, limitações e próximos passos. Reavalie dependências afetadas e execute regressões relevantes.
6. Não afirme que algo funciona se o teste não rodou. Não invente métricas, usuários, resultados de playtests ou assets aprovados. Quando o ambiente não representar o hardware alvo, identifique a limitação e forneça procedimento reproduzível para medir. Continue com validações independentes.

## Qualidade do jogo

- Primeira experiência jogável após o combate/hordas inicial, mesmo com um contrato temporário. Evite adiar toda a integração até o final.
- Desde o primeiro spike, uma cena precisa ter entrada, movimentação, câmera, feedback, colisor e reinício.
- Early UX: tela de jogo fullscreen/responsiva, navegação utilizável, sem rolar página durante gameplay, estados de carregamento/erro e controles de teclado comprovados.
- A interface permanente será criada gradualmente, com identidade própria e testes de usabilidade. Evite dashboards web genéricos como HUD.
- A simulação usa dados canônicos como referência e regras de balanceamento próprias e configuráveis. Separe cada snapshot e seu override.
- Modelagem/arte de qualidade: escala, pivot, silhueta, profundidade, materiais, iluminação, direções, transições, sombra de contato, composição e nitidez verificadas. Não aprovar por export bem-sucedido apenas.
- Efeitos com preparação, execução, impacto e recuperação alinhados ao evento de jogo. A legibilidade de perigos inimigos prevalece sobre cosméticos.
- Não acoplar o sucesso do modo local à existência de conta, serviço online, link externo ou chamada à PokéAPI.

## Testes de referência

Comandos previstos (alinhe ao gerenciador e nomes reais do projeto):

```text
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm test:e2e
pnpm build
pnpm qa:world
pnpm qa:assets
pnpm qa:performance
```

Criar scripts somente quando houver implementação real para executar. Não usar scripts vazios que retornem sucesso. Gravar logs, JUnit/HTML quando configurado, trace, screenshots e reproduções com seed. Evitar usar testes que aguardam tempo arbitrário quando um estado observável fornece sincronização.

## Gates de QA compartilhados

| Área | Evidência esperada |
|---|---|
| Compilação | Lint, typecheck strict, build real sem erro |
| Unidade | Casos positivos, bordas, falhas, invariantes e regressões |
| Integração | Catálogo, manifests, loader, save e API reais conforme a fase |
| E2E | Fluxos de gameplay e interface no navegador efetivamente executados |
| Visual | Screenshots revisados em múltiplas resoluções e estados, com correções |
| Mundo | Conectividade, spawn válido, colisão, água, rampas, escala e câmera |
| Combate | Sincronia dano/VFX, cooldowns corretos, telegráficos legíveis |
| Performance | 60 FPS como alvo inicial no hardware de referência registrado, frame time p50/p95, erros, densidade, draw calls e memória quando disponível; degradar cosméticos primeiro |
| Stress | 50/100/200/400 atores em degraus, teste prolongado e atualização de cenas quando aplicável; registrar capacidade medida e limites |
| Segurança | Validação de dados de entrada, autorização, segredos fora do repositório e servidor autoritativo na etapa online |
| Crédito | Manifestos e condições de uso por asset, revisão para distribuição |
| Continuidade | Especificação, relatório da fase, status e handoff atualizados |

## Critérios de conclusão

- PASS de cada gate aplicável com comandos executados e evidências.
- PARCIAL se uma parte foi entregue, mas não verificada ou possui requisito faltante.
- BLOQUEADA quando uma dependência independente e indispensável não puder ser resolvida, com diagnóstico e ações já tentadas.
- Não mascarar erros com placeholders produtivos, skips, mocks no lugar de integração real, testes desativados, supressão indiscriminada de erros ou restrições introduzidas pelo agente. Fixtures são permitidas em laboratório e testes quando identificadas.
- Decisões rotineiras, reversíveis e técnicas devem ser resolvidas pelo agente com documentação. Se houver uma decisão material que altera o conceito ou autorização de publicação, trate explicitamente.
