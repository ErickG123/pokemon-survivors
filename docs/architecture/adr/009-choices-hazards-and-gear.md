# ADR 009 — Escolhas, mecanismos de cenário e equipamentos

- **Data:** 28/12/2026. **Situação:** aceita.

## Contexto

A V8.1 pediu evolução adiável, eventos em grupo, quatro incursões com mecanismo próprio, interiores e equipamentos, sem criar um segundo motor.

## Decisões

1. **Evolução é um direito guardado no ator (`owed`).** `advanceGrowth` é o único lugar que transforma. O pedido vem no comando comum, então solo, coop e reconexão seguem a mesma regra.
2. **Portão é função do estado.** `gateShut` decide por portões abertos e nível da maré; `syncGates` só reflete isso na colisão. O cliente online chama a mesma função a cada estado.
3. **Perigo de cenário é dado do mundo.** Fissuras, ventos e teto vêm do manifesto do Blender e avançam em `terrain-hazards.ts`. Todos avisam antes de ferir.
4. **Interior é uma sala do mesmo mundo.** A porta desloca a equipe. Não há troca de cena, novo carregamento nem segunda cópia dos serviços.
5. **Equipamento é multiplicador lido, não atributo somado.** Evita acúmulo por troca, evolução ou reconexão.
6. **Captura restrita tem dono.** `caughtBy` registra quem conteve; `capturedBy` monta o resultado de cada um.
7. **Colisão por índice espacial**, refeito quando a lista de sólidos muda.

## Consequências

- `worldVersion` sobe para 7: API e cliente precisam ser reiniciados juntos.
- `gear` e `paths` entram no JSON de progresso. Não há migração de banco.
- O mapa da base ficou mais comprido; o minimapa mostra só a parte externa (`chart`).
