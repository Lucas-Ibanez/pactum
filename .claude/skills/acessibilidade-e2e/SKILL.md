---
name: acessibilidade-e2e
description: Testar leitura, teclado, foco, responsividade e vazamento temporal da interface Pactum com Playwright e axe.
---
Leia design/branding/ACCESSIBILITY.md e docs/stack-v2.md §8.6 e §13.2. No bootstrap teste somente o shell implementado; E06/E14 aguardam o replay real.
Use viewports 1440, 1280 e 390; confira também perda de conteúdo a 320. Abra/feche o detalhe por teclado, Escape e retorno de foco, com outline visível e tabelas nomeadas.
Busque valores futuros em texto e atributos acessíveis. Aguarde fontes reais e verifique naturalWidth da logo. Em redução de movimento, transições/animações ficam desativadas.
Rode axe e registre violações por impacto, junto com captura e hash do candidato. Axe não comprova WCAG integral nem compreensão humana; não declare leitura guiada se ela não ocorreu.
