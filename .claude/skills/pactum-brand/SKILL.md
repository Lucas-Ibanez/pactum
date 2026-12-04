---
name: pactum-brand
description: Identidade visual e verbal da Pactum aplicada ao MVP (cores pelos tokens --p-*, tipografia, logo, tom, regras de estado). Use em QUALQUER trabalho visual ou de texto da jornada. Não use para lógica do motor de domínio.
---

# Pactum — identidade no MVP

> Importada da landing (repositório pactum.ai, skill `pactum-brand`, commit d26420a) e adaptada ao MVP pela decisão ARQ-07. A fonte de verdade é o kit em `design/branding/` (comece pelo `README.md`, lido integralmente). Se esta skill e o kit divergirem, o kit vence; registre a divergência no relatório.

**Nome:** Pactum · **Slogan:** Compromissos em operação. · **Assinatura:** Clareza para acompanhar. Evidência para agir.
Preserve a redação exata. Chaves históricas `pacto` em IDs e arquivos não mudam. Estilo: minimalismo técnico (Swiss Tech) com futurismo sóbrio.

## Cores: só por token

`src/estilos/tokens.css` é gerado (`marca:gerar`) e protegido: não edite. Consuma as variáveis em `src/estilos/app.css`. A varredura do portão recusa cor literal (`#hex`, `rgb()`, `hsl()`, `oklch()`) em `src/` e classes de cor padrão ou arbitrárias do Tailwind.

| Papel | Token | Referência |
|---|---|---|
| Fundo da página | `--p-canvas` | #F6F5FA |
| Cartões e molduras | `--p-surface`, `--p-surface-raised` | #FFFFFF |
| Superfície discreta | `--p-surface-subtle` | #EFEDF4 |
| Texto principal | `--p-text` | #221F33 |
| Texto secundário | `--p-text-muted` | #635E73 |
| Marca, botão principal, links, seleção | `--p-primary` (+ `-hover`, `-active`), texto `--p-on-primary` | #5B46B2 |
| Destaque pequeno sobre escuro | `--p-accent` | #B8A6FF |
| Seleção | `--p-selection`, `--p-selection-text` | |
| Bordas e controles | `--p-border`, `--p-control-border` | |
| Foco | `--p-focus` | |
| Estados | `--p-success-*`, `--p-warning-*`, `--p-danger-*`, `--p-info-*`, `--p-neutral-*` (pares `-bg` e `-text`) | |
| Cena do campus | `--p-scene-bg` | |
| Grafite (cabeçalho escuro) | `--p-brand-graphite` | #171522 |

Superfícies escuras: grafite, texto branco, destaques lilás. Nada de outras matizes, neon ou gradientes multicoloridos.

## Tipografia

IBM Plex Sans para tudo; IBM Plex Mono só para IDs e referências (`E06`, `D07`, `UM-01`). Fontes locais do kit, sempre por `var(--p-font-sans)` e `var(--p-font-mono)`: a varredura recusa `font-family` fora dessa camada e `@font-face` em `src/`. Pesos 400, 500 e 600; sem itálico sintético. Escala por tokens `--p-type-*`:

| Papel | px / entrelinha | Peso | Token |
|---|---|---|---|
| H1 da tela | 32/40 | 600 | `--p-type-h1-*` |
| H2 | 24/32 | 500 | `--p-type-h2-*` |
| H3 de cartão | 18/26 | 500 | `--p-type-h3-*` |
| Indicador | 32/40 | 500 | `--p-type-metric-*` |
| Corpo | 16/24 | 400 | `--p-type-body-*` |
| Tabela / navegação | 14/20 | 400–500 | `--p-type-table-*` |
| Botão / rótulo | 14/20 | 500 | `--p-type-label-*` |
| Metadado | 12/18 | 400 | `--p-type-meta-*` |
| ID / referência (Mono) | 12/18 | 400 | `--p-type-code-*` |

Uma H1 por tela. Títulos à esquerda, caixa de frase; caixa alta só em siglas e etiquetas curtas. `font-variant-numeric: lining-nums tabular-nums` em números comparáveis. Moedas e unidades explícitas (US$ 350 mil, 12.420 m³); ausência não é zero.

## Forma

Grade de 8 px (`--p-space-*`). Raios por `--p-radius-*` (8 px em botões e selos, 12 px em cartões, até 16 px em molduras grandes). Linhas de 1 px em `--p-border`. Sombras só por `--p-shadow-*`, baixas; nunca sombras coloridas fortes.

## Logo

SVGs do kit, servidos de `/branding/assets/logos/svg/` (publicados pelo gerador a partir de `design/branding/assets/`). Cabeçalho escuro: `pactum-horizontal-reverse.svg`, sem slogan. Não distorcer, não aplicar gradiente, não recriar em código, não otimizar o SVG.

## Regras invioláveis

1. Íris **nunca** indica cumprimento de obrigação. Estado operacional = rótulo + ícone + cor semântica.
2. Verde não é usado como "ok" na água; cor de sucesso não declara conformidade global.
3. Botão principal: fundo íris, texto branco.
4. Contraste AA em todo par texto/fundo (`design/branding/qa/` tem os contrastes calculados).
5. Tom direto, factual, sem hipérbole ("revolucionário", "garante"). A Pactum prepara evidência e encaminhamentos; não multa, não decide dano, não fecha vendas, não recebe o benefício.
6. Aviso de ficção sempre visível (`textos.ficcao`). A analista Laura Narume é personagem fictícia: use só as ilustrações e poses do guia `design/personagens/analista/README.md`.
