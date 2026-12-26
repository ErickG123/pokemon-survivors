# Validar grounding

1. Execute pnpm qa:grounding e pnpm qa:world.
2. Com pnpm dev em execução, rode pnpm qa:visual. O script grava capturas e contatos em docs/qa/evidence.
3. Na base, abra Laboratório e habilite Pista de apoio. Congele e avance quadros para examinar o contato.
4. Revise espécies, direções, mudanças de câmera e a pista. A tolerância automatizada da transformação é 0,00001 m e 0,01 px.
5. Registre divergências em docs/qa/grounding-audit.md. A medida matemática não comprova sozinha o contato anatômico.
