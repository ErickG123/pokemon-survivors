# PROMPT AUXILIAR — Blender headless, automação Python e geração profissional de cenários 3D

## Contexto e missão

Você é o agente de desenvolvimento responsável pelo pipeline de produção de assets 3D e cenários de um jogo web de expedições e combate. O projeto pretende utilizar personagens em sprites direcionais dentro de ambientes tridimensionais estilizados, com renderização WebGL2, Babylon.js como engine proposta, React/Vite/TypeScript strict e ferramentas Node.js. Leia a GDD, os documentos do projeto, AGENTS.md e as decisões técnicas existentes antes de implementar. Adapte esta especificação à arquitetura real do repositório, registrando alterações necessárias.

O usuário não pretende modelar árvores, rochas, terrenos, estruturas, objetos ou cenários manualmente no Blender. Seu objetivo é criar um pipeline que permita ao Codex produzir, alterar, validar e exportar esses elementos executando comandos e scripts Python, com parâmetros versionados. O usuário deve conseguir aprovar o resultado visual e solicitar ajustes em linguagem natural, enquanto o agente modifica os scripts e regenera os assets.

Execute esta tarefa integralmente. Instale a ferramenta real, implemente os geradores, gere assets de verdade, exporte-os, integre-os ao jogo, execute testes e corrija os problemas encontrados. Não entregue apenas uma proposta, arquivos vazios, pseudocódigo ou uma lista de comandos para o usuário executar. Se um impedimento técnico real impedir alguma etapa, documente especificamente o que falhou, o que foi tentado e continue com as etapas independentes.

## 1. Preparação do ambiente e instalação do Blender

1. Detecte sistema operacional, arquitetura, diretórios do repositório, gerenciador de pacotes, espaço disponível e instalação de Blender eventualmente existente.
2. Priorize o Blender oficial estável da linha LTS, distribuído em formato portátil para Windows (ZIP) ou arquivo oficial equivalente no Linux/macOS. A linha 5.2 LTS é uma candidata inicial. Consulte o site oficial no momento da execução, confirme compatibilidade, selecione um patch concreto e registre a versão exata em um arquivo de configuração. Não invente URL, versão ou checksum.
3. Baixe a distribuição oficial se a versão selecionada ainda não estiver instalada e descompacte-a em um diretório de ferramentas local do projeto, como `.tools/blender/<version>/<platform>/`. Suporte alternativa explícita de caminho por `BLENDER_EXECUTABLE`. Não exija administrador para uma instalação portátil e não modifique PATH global nem desinstale versões existentes.
4. Quando houver checksum oficial, valide SHA-256 antes da instalação. Registre a origem e as evidências de integridade. Use timeout, retries limitados, extração segura e instalação idempotente. Não comprometa o repositório com binários do Blender, caches ou arquivos temporários.
5. Não escolha builds experimentais ou nightly apenas por serem chamadas de versões de desenvolvimento. O Blender normal inclui a API Python `bpy` e suporta execução em segundo plano. O módulo `bpy` avulso para Python pode ser estudado opcionalmente, mas o fluxo principal será a execução do binário portátil, com o interpretador Python embarcado e a versão da API correspondente.
6. Implemente um bootstrap reproduzível, preferencialmente com um script Node.js/TypeScript compatível com Windows e Linux, e wrappers PowerShell/bash quando úteis.
7. Execute efetivamente o bootstrap e verifique o caminho, `--version` e o carregamento de `bpy`. Registre sistema, versão do Blender, Python embarcado e informações da execução.

Exemplos de comandos depois de configurado o caminho, a adaptar ao ambiente real:

```powershell
& $env:BLENDER_EXECUTABLE --version
& $env:BLENDER_EXECUTABLE --background --factory-startup --python-exit-code 1 --python-expr "import bpy; print(bpy.app.version_string)"
& $env:BLENDER_EXECUTABLE --background --factory-startup --python-exit-code 1 --python tools/blender/scripts/generate_scene.py -- --config tools/blender/scenes/forest.json --output assets/generated/forest
```

```bash
"$BLENDER_EXECUTABLE" --background --factory-startup --python-exit-code 1 --python tools/blender/scripts/generate_scene.py -- --config tools/blender/scenes/forest.json --output assets/generated/forest
```

O comando de exemplo define o contrato esperado. Implemente de fato os scripts antes de invocá-los. Não dependa de abrir a interface gráfica ou acionar atalhos manualmente. Mantenha execução automática de scripts contidos em blends externos desabilitada; execute scripts Python do próprio projeto explicitamente.

Referências técnicas oficiais:
- https://www.blender.org/download/
- https://www.blender.org/download/lts/
- https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html
- https://docs.blender.org/api/current/
- https://docs.blender.org/api/current/info_advanced_blender_as_bpy.html
- https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html

## 2. Arquitetura do pipeline

Crie uma fronteira clara entre a criação dos assets no desenvolvimento, a montagem dos mapas e a simulação em tempo real no navegador.

Fluxo esperado:

```mermaid
flowchart TD
    A["Especificação JSON e seed"] --> B["Orquestrador Node TS"]
    B --> C["Blender headless e bpy"]
    C --> D["Modelos e cena editável"]
    C --> E["GLB e metadados"]
    C --> F["Previews e relatórios"]
    E --> G["Validação de assets"]
    G --> H["Babylon.js e mapas"]
    H --> I["Testes de gameplay"]
```

Estrutura indicativa, que deve ser harmonizada com os diretórios existentes:

```text
tools/
  blender/
    bootstrap/
    scripts/
      core/
      generators/
      materials/
      scenes/
      export/
      validation/
      generate_asset.py
      generate_scene.py
    configurations/
    scenes/
    tests/
packages/
  asset-pipeline/
  game-content/
  renderer/
assets/
  source/
    blender/
  generated/
    environment/
    maps/
    previews/
    manifests/
docs/
  art/
  architecture/
  qa/
.tools/
  blender/
```

- Ferramentas Node TS devem chamar Blender como subprocesso com argumentos separados, logs, tratamento de exit code, timeout, possibilidade de cancelar, caminhos portáveis e captura de saída.
- Scripts Python devem ser modulares, testáveis e orientados a configurações. Evite duplicação de setup, materiais, nomes, geração de geometria e exportação.
- Use JSON com schema e validação para descrever parâmetros de geração. A CLI deve recusar entradas inválidas com diagnóstico contextualizado.
- Não exponha a execução de Python/Blender nem comandos arbitrários a jogadores. Trata-se de tooling de desenvolvimento e produção de conteúdo, não de endpoint público do backend.
- Mantenha o Blender fora do runtime web, inclusive se a API de jogo ainda não existir.
- Crie manifests com origem, seed, versão do gerador, versões de ferramentas, hashes quando aplicáveis, arquivos produzidos, metadados de colisão, materiais, dimensões, quantidade de triângulos, licenças e status de aprovação visual.

## 3. Biblioteca de assets 3D procedurais

Implemente geradores com parâmetros de estilo, dimensões, material, geometria, LOD e variantes. Produza objetos individualmente reutilizáveis; não use a cena inteira como um único mesh impossível de organizar ou otimizar.

Biblioteca inicial obrigatória:

| Categoria | Exemplos |
|---|---|
| Vegetação | 3 estilos de árvore, arbustos, grama, flores, vegetação baixa |
| Rochas | Pedras pequenas, médias, grandes, formações e penhascos |
| Terreno | Módulos de chão, colinas, rampas, bordas e trilhas |
| Água | Superfície e bordas de lago/rio, pedras de margem |
| Estruturas | Ruínas, arcos, colunas, muros quebrados, ponte |
| Interação | Altar, caixa, marcador de objetivo e ponto de extração |
| Ambientação | Troncos caídos, cogumelos, sinalização, elementos naturais |

Use geometria procedural baseada em malhas, curvas, modificadores, operações booleanas quando necessárias e Geometry Nodes quando forem adequados. Use instâncias, materiais compartilhados e reaproveitamento de meshes. Verifique a avaliação dos modificadores ao exportar, pois nem todos os efeitos do Blender representam-se diretamente em glTF.

### Direção artística

A meta é um ambiente 3D estilizado com aparência consistente de videogame, que combine com sprites pixel art direcionais de criaturas. Defina uma paleta por bioma, silhuetas marcantes, formas naturais simplificadas, leitura de profundidade, detalhes em escala coerente, variações controladas e superfícies com contraste equilibrado.

Crie objetos originais para o projeto e utilize somente recursos de fontes compatíveis com o uso planejado. Não extraia nem replique modelos, cenários, efeitos ou interface exclusivos de outros jogos. Mantenha créditos e licenças para qualquer dependência externa.

A primeira versão deve ter caráter estilizado e jogável. Não considere um ambiente preenchido com cubos, esferas e cilindros crus ou terreno vazio como resultado final. Crie uma composição visual com silhuetas, agrupamentos naturais, assimetria, materiais, pontos de interesse e regras claras de navegabilidade.

Antes de consolidar o estilo:
1. Gere uma folha de previews de objetos e suas variantes.
2. Gere ângulos de câmera próximos à visão do jogo e vistas de inspeção.
3. Analise as imagens efetivamente renderizadas e corrija proporções, recortes, iluminação e repetição excessiva.
4. Registre o estilo escolhido e configurações, de modo que novos assets sigam a mesma identidade.

## 4. Geração automatizada de cenários e biomas

Implemente um formato declarativo de mapa com parâmetros suficientes para gerar protótipos controlados e variações por seed.

Exemplo de estrutura conceitual, a ajustar ao schema implementado:

```json
{
  "id": "forest-region-01",
  "biome": "forest",
  "seed": 12345,
  "dimensions": {"width": 120, "depth": 120},
  "terrain": {
    "heightProfile": "rolling-hills",
    "walkableSlopeDegrees": 28
  },
  "zones": [
    {"id": "arrival", "kind": "safe"},
    {"id": "grove", "kind": "exploration"},
    {"id": "ruins", "kind": "objective"},
    {"id": "clearing", "kind": "combat"},
    {"id": "exit", "kind": "extraction"}
  ],
  "features": {
    "trees": true,
    "rocks": true,
    "river": true,
    "bridges": true,
    "ruins": true
  }
}
```

Primeiro cenário de referência: floresta com colinas suaves, rio ou lago, trilha principal e alternativa, clareira de combate, pequena ruína, ponte/rampa, pontos de spawn e saída. Deve existir espaço suficiente para movimentação e combate contra grupos, incluindo criaturas de diferentes tamanhos. Respeite a câmera, o design do mapa e a dimensão lógica de jogo.

Regras:
- Utilize seeds e operações estáveis para reproduzir layouts e variações.
- Diferencie terreno transitável, água, obstáculos, decoração sem colisão e áreas restritas.
- Posicione vegetação sem bloquear rotas, entrada, saída e pontos de interesse.
- Não distribua objetos apenas por aleatoriedade uniforme. Considere zonas, densidade, bordas, agrupamentos, trilhas, terreno e vistas.
- A entrada, objetivo e extração devem pertencer a uma região conectada navegável.
- Em desníveis, garanta rampas e conexões transitáveis. Não crie saltos obrigatórios se o jogador não possui essa mecânica.
- Valide spawn sem intersectar sólidos, sem surgir abaixo do terreno e com distância mínima apropriada.
- Exporte metadados de mapa para navegação, colisão, interação, zonas, pontos de spawn, áreas de água e câmera, de acordo com a engine e contratos.
- Gere no mínimo três seeds de validação para a floresta e compare diferenças, navegabilidade e desempenho.
- Prepare o sistema para biomas futuros, sem implementar todos superficialmente nesta etapa.

O Blender cuida da produção de meshes, materiais, biblioteca modular, geometria de terreno e previews. O runtime do jogo usa os assets e metadados gerados para renderizar, montar regiões conforme seus dados e executar combate, física, IA, água animada, clima e efeitos dinâmicos. Se o jogo já utilizar geração procedural em tempo real, preserve-a, adaptando o pipeline para módulos e regras de criação reutilizáveis.

## 5. Exportação e integração web

Gere outputs reais para o cenário e os assets principais:

- `.blend` editável, quando o asset ou mapa precisar ser revisado.
- `.glb` para carregamento no Babylon.js.
- Texturas necessárias com caminhos corretos.
- Manifesto de cena e metadados de geometria, transformações e colisões em JSON.
- Previews PNG/JPEG para inspeção.
- Relatórios de validação e benchmark.

Implemente exportação selecionada por coleção e nomenclatura previsível, com exportação glTF 2.0 e validação por loader real da engine. Registre os eixos, unidades, escala, posição de origem e transformação aplicada. Verifique conversão do Blender Z-up para glTF/engine, orientação dos objetos, pivots ancorados no chão, materiais e normais. Não aplique múltiplas conversões de eixos involuntariamente.

Versione scripts, configurações, manifests e fontes de produção de acordo com a política do repositório. Classifique outputs regeneráveis, caches e binários grandes e avalie Git LFS somente quando houver necessidade e suporte definido.

Separe mesh visual de collider e representação de navegação. Use colliders simples apropriados à jogabilidade. Não use malhas detalhadas para colisão de todas as árvores, pedras e inimigos. Respeite sombras de contato, oclusão e a altura dos sprites em relação ao chão.

Para água, gere uma geometria base apropriada. No runtime implemente shader de superfície e movimento cosmético sem variar a altura de colisão por efeito visual. Não gere água oscilando verticalmente de forma exagerada.

Otimize materiais, texturas, instancing/thin instances quando adequados, LOD e culling. Não defina polígonos e draw calls arbitrários como um resultado garantido. Meça, defina orçamento por categoria com base no dispositivo de referência e documente ajustes. Teste a cena com sprites e efeitos em movimento, pois qualidade visual isolada não garante desempenho no jogo.

## 6. Previews e revisão visual dirigida pelo agente

Crie uma ferramenta de geração de previews com:

- Câmera de gameplay e vistas ortográficas/isométricas de inspeção.
- Iluminação consistente e fundo adequado para avaliar objetos.
- Folhas de contato com variantes por categoria e nomes de assets.
- Screenshot do mapa inteiro e áreas de interesse.
- Preview do cenário carregado no jogo real com HUD, Pokémon/sprites autorizados disponíveis, sombras, obstáculos e efeitos relevantes.

O Codex deve capturar e inspecionar as imagens reais, verificar o resultado em movimento quando possível e iterar. Registre problemas observados e alterações feitas. Não aprove assets apenas porque o comando de exportação retornou sucesso.

Se o projeto ainda não possui sprites disponíveis ou aprovados para uso, utilize uma representação de teste claramente identificada para avaliar escala, movimento e oclusão. Não reproduza designs específicos de recursos ausentes. Não reinterprete sprites de espécies existentes para tentar compensar falta de dados.

## 7. Comandos padronizados

Implemente comandos simples e documentados no gerenciador de pacotes adotado. Nomes sugeridos, adapte aos scripts existentes e evite conflitos:

```text
pnpm blender:setup
pnpm blender:doctor
pnpm assets:generate -- --category trees --seed 42
pnpm assets:generate -- --category rocks --seed 42
pnpm world:generate -- --biome forest --seed 12345
pnpm assets:preview -- --scene forest
pnpm assets:validate
pnpm qa:world
```

- `blender:setup`: instala ou localiza a versão fixada, valida e configura.
- `blender:doctor`: verifica a existência, versão, execução de bpy, caminho, scripts e exportador glTF.
- `assets:generate`: cria assets unitários e variantes.
- `world:generate`: cria mapa real e seus metadados.
- `assets:preview`: gera previews modelísticos e de cena.
- `assets:validate`: verifica manifests, geometrias, materiais, licenças e exports.
- `qa:world`: executa testes do pipeline e validação de cenário no jogo.

Se algum comando depender de uma ferramenta prévia, a mensagem de erro deve informar como configurar e diagnosticar, sem ignorar a falha silenciosamente. Garanta a execução de cada comando pelo agente e não apenas a existência de scripts declarados.

## 8. Validação automatizada e testes reais

### 8.1. Bootstrap e scripts

- Instalação idempotente, identificação correta de versão, execução em caminhos com espaços e subprocessos com exit code adequado.
- Smoke test de Python com import de bpy e criação de um mesh simples, salvar blend e exportar GLB.
- Testes de tratamento de configuração inválida, ausência de binário e falha de script.
- Geração repetida com mesma seed, comparação de metadados estruturados, contagens e geometria relevante. Não exigir equivalência byte a byte de blends quando metadados internos variarem legitimamente.

### 8.2. Assets e export

- Nenhum mesh vazio, vértice inválido ou transformação não finita.
- Normais, dimensões, pivots, materiais, referências de textura e formatos.
- Exportação GLB legível pelo Babylon.js e válida pelo validador glTF adequado.
- Verificação de nomes estáveis e separação de dados de colisão.
- Orçamento de triângulos, texturas, pesos de arquivos, draw calls e memória medidos quando disponibilizados.
- Manifests com versão, origem/licença, seed e identificação.
- Previews suficientes para revisar o resultado visual.

### 8.3. Mundo e gameplay

- Testes de conectividade de rotas em três seeds.
- Caminho real do início até objetivo e saída.
- Colisões de árvores, pedras, estruturas e margem de água.
- Rampa, degrau, declive, volumes e comportamento de criatura voadora quando aplicável.
- Spawn válido, piso estável e sem interseções graves.
- Câmera sem oclusão permanente ou tremor.
- Cenário carregado no jogo web e teste E2E Playwright com teclado, movimento, câmera e screenshot. Use os sistemas existentes de combate quando já estiverem disponíveis e teste a integração em cena, incluindo VFX e sprites.
- Registre FPS/frame time, quantidade de objetos renderizados, qualidade e hardware de referência. Registre limitações reais se Chromium/software renderer ou CI não forem representativos do PC alvo.

Não afirme que testes passaram se não rodaram. Se algum critério depender de ambiente gráfico específico, execute o que estiver ao alcance, documente o resultado real e mantenha o teste pendente identificável.

## 9. Documentação, logs e SDD

Crie ou atualize as especificações sem substituir requisitos aprovados de forma silenciosa. Documente:

- ADR da escolha de Blender LTS portátil/headless.
- Versão fixada, plataforma, origem e instalação.
- Sintaxe dos comandos e exemplos de configuração.
- Pipeline de assets e arquitetura de subprocessos.
- Schemas do gerador e do manifesto.
- Instruções para criar novas variantes, biomas e assets por edição dos scripts/configurações.
- Convenções visuais, cores, escala e nomenclatura.
- Lista dos assets gerados e dos modelos reutilizados.
- Orçamentos de performance e critérios visuais.
- Evidências de testes, capturas de tela e relatórios de QA.
- Próximas pendências, riscos, limitações e decisões de ambiente.

Crie instruções AGENTS.md específicas do diretório de tooling/modelagem se úteis. Elas devem orientar o agente a gerar e revisar cenários autonomamente, sem exigir que o usuário abra Blender manualmente, e preservar a arquitetura e fluxo de trabalho do projeto. Não transforme escolhas incidentais em bloqueios irreversíveis.

## 10. Ordem de execução

1. Inventário e análise dos documentos atuais.
2. Bootstrap do Blender portátil/headless e smoke test.
3. Configuração versionada, executor TypeScript e schemas.
4. Biblioteca de geradores Python e materiais.
5. Exportador, manifests e testes de assets.
6. Geração da floresta de referência e variantes.
7. Previews e revisão visual iterativa.
8. Integração Babylon.js/renderizador usado no projeto.
9. Navegabilidade, colisões e teste real de gameplay.
10. Performance, E2E, logs, documentação e relatório.

Não parar depois da criação de um plano. Execute cada etapa autorizada que seja possível e conclua as dependências técnicas do pipeline.

## 11. Critérios para considerar a tarefa concluída

- Blender instalado ou localizado na versão oficial fixada e executado em modo headless.
- Scripts Python executados com bpy real e geração automatizada comprovada.
- Geradores de ambiente com parâmetros, variantes e estilo consistente.
- Modelos 3D reais produzidos e exportados.
- Uma floresta completa gerada como referência, com seeds de teste e pontos de interesse.
- Previews inspecionados e ajustes visuais documentados.
- Arquivos GLB e metadados válidos, carregados no jogo.
- Mundo navegável e colisões verificadas no gameplay real.
- Comandos reproduzíveis para regenerar assets e cenários sem modelagem manual.
- Testes, logs e documentação atualizados com resultados honestos.

O relatório final deve apresentar o status de cada critério, a versão efetivamente instalada, comandos executados, caminhos dos principais outputs, imagens de referência, métricas de desempenho e QA, bugs corrigidos, limitações e próximos passos. O usuário deverá receber um pipeline utilizável pelo Codex para criação e alteração contínua de cenários do jogo.
