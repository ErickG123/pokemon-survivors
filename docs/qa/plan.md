# Plano de QA

Execute lint, typecheck, test, build e validação de assets em cada alteração relevante. Use testes de integração com PostgreSQL para mudanças de API e transações. Execute Playwright para fluxos reais local e cooperativo.

Para mundo e sprites, execute qa:world, qa:grounding, qa:sprites e qa:visual com Vite ativo. Revise as capturas da pista e compare os contatos numéricos. Para UI, execute qa:ux e examine os screenshots em resoluções diferentes.

O benchmark usa Chromium SwiftShader e mede tempo de quadro em laboratório. Ele não substitui medição em GPU de dispositivo alvo ou sessões prolongadas. Os relatórios atuais estão nesta pasta.
