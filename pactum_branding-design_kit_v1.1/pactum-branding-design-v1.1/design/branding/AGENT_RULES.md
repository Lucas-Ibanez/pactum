# Instruções para o agente de frontend — Pactum

Estas instruções tratam da marca e da experiência. As instruções do usuário e a lógica canônica do projeto prevalecem.

Este guia é consultado a partir do [arquivo mestre](README.md), após o encaminhamento pelo `AGENT.md` da raiz do projeto. Os caminhos abaixo são relativos a `design/branding/`.

## Ordem de leitura

`DESIGN.md` → `BRAND.md` → `LOGOS.md` → `COLORS.md` → `TYPOGRAPHY.md` → `SCREEN_BLUEPRINTS.md` → `COMPONENTS.md` → `MOTION.md` → `ACCESSIBILITY.md` → `IMPLEMENTATION.md`.

## Preserve

- Nome: **Pactum**. Slogan: **Compromissos em operação.** Assinatura: **Clareza para acompanhar. Evidência para agir.**
- Símbolo aprovado: duas peças, envelope aproximadamente quadrado arredondado, encaixe central curvo. Não usar as explorações oval, triangular ou em losango.
- Usar SVGs deste pacote e IBM Plex Sans / IBM Plex Mono locais. Não redesenhar a marca com CSS, emoji, ícone genérico ou texto em fonte substituta.
- Interface clara, estrutura de cabeçalho em grafite e marca em íris. Temas escuros do kit servem a superfícies institucionais e testes; não exigem um seletor global de tema no MVP.
- As cinco entradas: Visão geral, Acordo, Evidências, Histórico e Custos.
- Campus esquemático com pontos equivalentes em lista; dados e textos permanecem em HTML.
- Ações do avaliador revelam a história; não movimentam dinheiro nem autorizam atos.
- Estados são recebidos do domínio. Componentes apenas os representam.

## Trabalhe assim

1. Localize os documentos canônicos, dados e componentes do projeto antes de alterar código.
2. Importe tokens e fontes; use primeiro o lockup horizontal sem slogan no cabeçalho.
3. Construa estrutura responsiva e estados E00 antes de adicionar animação.
4. Reutilize os primitivos acessíveis já presentes, especialmente Base UI/shadcn quando adotados no projeto. Não misture famílias de primitivos por estilo visual.
5. Mantenha o motor independente da apresentação. Nunca transforme `examples/ui-fixture.json` em fonte de verdade da demo.
6. Faça verificações pertinentes de build, interação, teclado, responsividade e movimento reduzido.
7. Relate alterações e limitações verificadas. Não declare acessibilidade integral apenas por passar em uma ferramenta.

## Evite

- Paleta verde/marfim dos documentos antigos, slogans novos e fontes Inter/Space Grotesk.
- Contadores animados de dinheiro/volume, efeitos que antecipem eventos, animação contínua do campus ou confetes.
- Total mensal conhecido quando faltam dados; cores que indiquem cumprimento geral; cartão “licença social 87%”.
- Controles falsos de produção, conexão ao vivo inventada, chatbot, telemetria ou login sem escopo.
- Importar fotos, marcas de terceiros, domínios remotos de fontes ou novas bibliotecas apenas para decoração.

Se faltarem os eventos e documentos canônicos, entregue a estrutura visual conectável e identifique essa dependência; não invente a sequência completa como se estivesse validada. Isso não bloqueia o trabalho de identidade, layout e componentes independentes.
