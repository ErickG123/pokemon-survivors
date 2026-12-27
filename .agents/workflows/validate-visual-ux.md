# Validar interface

1. Inicie pnpm dev e execute pnpm qa:visual para capturar o fluxo local.
2. Execute pnpm qa:ux e revise as capturas do título, base, jogo e pausa.
3. Teste teclado, escala, movimento reduzido e tamanhos de janela afetados.
4. Para alterações de desempenho, execute pnpm qa:performance com o servidor ativo.
5. Registre ambiente, resultados e pendências em docs/qa/visual-ux-audit.md.

## Comparação antes e depois

1. Guarde a versão anterior em um worktree e sirva-a em outra porta.
2. `QA_URL=http://127.0.0.1:5174 pnpm qa:journey before` e `pnpm qa:journey after`: mesmo percurso, seed e viewport. Saída em `.cache/qa`.
3. `pnpm qa:render <url>` nas duas versões mede quadro, draw calls e memória após trocas de região.
4. Abra as imagens. Arquivo existente não prova qualidade.
5. Em máquina sem GPU, `QA_SLOW=4 pnpm test:e2e` amplia prazos sem mudar asserções.
