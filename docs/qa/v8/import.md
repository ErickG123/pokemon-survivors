# V8 — Dados e sprites importados

Gerado a partir dos arquivos de dados em 28/12/2026. Refaça com `pnpm sprites:import` e `pnpm reference:import`.

## Sprites (SpriteCollab, revisão `7a29398ef80e`)

| Situação | Espécies |
|---|---|
| Importadas | 499 |
| Fora: extraídas de jogo comercial (crédito CHUNSOFT) | 474 |
| Fora: animação incompleta na fonte | 10 |
| Recusa técnica (arquivo inválido) | 1 |

- **Animações:** 1490, em 8 direções. Licenças: CC_BY-NC_4 (748), PMDCollab_1 (514), PMDCollab_2 (228).
- **Retratos:** 492.
- **Sem animação de ataque na fonte:** Grovyle, Glameow, Jellicent, Sirfetch’d, Copperajah, Toedscool, Pecharunt. Usam o clipe parado durante o golpe.
- **Recusada:** 568: unrecognised content at end of stream.
- **Cobertura por geração:** 1ª: 3, 2ª: 6, 3ª: 4, 4ª: 6, 5ª: 140, 6ª: 70, 7ª: 83, 8ª: 92, 9ª: 95. As quatro primeiras são raras porque quase tudo delas, na fonte, vem do jogo comercial.
- **Licença:** uso sem fins lucrativos e com crédito. Os textos estão em [docs/legal/spritecollab](../../legal/spritecollab/LICENSE.CC_BY-NC_4.md) e os autores aparecem em Manual → Créditos.
- **Itens, esferas e frutas:** não existem no SpriteCollab. Os ícones e modelos do jogo são originais.

## Dados (espelho oficial da PokéAPI)

- **Recursos lidos:** `berry`, `item`, `pokemon`, `pokemon-species`, `pokemon/{id}/encounters`, `evolution-chain`.
- **Espécies com dados:** 499 de 499. Ramos de evolução entre espécies presentes: 195. Com mais de um ramo: Yamask, Cosmoem, Applin, Charcadet.
- **Habitat informado:** 13 espécies. **Áreas de encontro informadas:** 363. Por isso o habitat do Field Atlas sai do tipo, por decisão própria.
- **Restritas:** 56 lendárias ou míticas pela fonte. Ultracriaturas e paradoxos não têm marca na fonte e foram restritos à mão.
- **Rede em jogo:** nenhuma. Tudo é lido de arquivos locais.

## Decisões próprias

Raridade, habitat, risco, preço, chance e efeito são do Field Atlas. A cadeia de evolução é a da fonte, mas as condições (nível 16, pedra, troca) ficam só como referência: no jogo valem os níveis 3 e 6 da saída.
