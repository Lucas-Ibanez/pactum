# Tipografia

## Famílias

**IBM Plex Sans**: conteúdo, interface, títulos, indicadores, tabelas e botões. **IBM Plex Mono**: IDs e referências técnicas curtas. As fontes em `assets/fonts/` são reais, locais e acompanhadas das respectivas licenças OFL. O aplicativo não precisa consultar Google Fonts ou outro serviço.

A Sans variável inclui pesos 100–700 e eixo de largura; usar largura normal de 100% e, nesta identidade, apenas 400, 500 e 600. Mono é regular 400; não sintetizar semibold ou itálico com o arquivo incluído. Não há arquivo itálico no kit: usar destaque semântico normal ou adicionar a fonte oficial se o conteúdo exigir itálico real.

## Hierarquia aprovada

Referência: raiz de 16 px, unidades rem equivalentes. Não fixar uma raiz que impeça preferências do usuário ou zoom.

| Papel | Fonte | px / entrelinha | rem / entrelinha | Peso |
|---|---|---:|---:|---:|
| Chamada | Sans | 56 / 64 | 3,5 / 4 | 500 |
| H1 | Sans | 32 / 40 | 2 / 2,5 | 600 |
| H2 | Sans | 24 / 32 | 1,5 / 2 | 500 |
| H3 | Sans | 18 / 26 | 1,125 / 1,625 | 500 |
| Indicador | Sans | 32 / 40 | 2 / 2,5 | 500 |
| Corpo | Sans | 16 / 24 | 1 / 1,5 | 400 |
| Tabela / navegação | Sans | 14 / 20 | 0,875 / 1,25 | 400–500 |
| Botão / label | Sans | 14 / 20 | 0,875 / 1,25 | 500 |
| Metadado secundário | Sans | 12 / 18 | 0,75 / 1,125 | 400 |
| ID / referência | Mono | 12 / 18 | 0,75 / 1,125 | 400 |

Em largura abaixo de 640 px: chamada 36/44 px e H1 28/36 px. Corpo permanece 16/24 px. Elementos de entrada em dispositivos de toque têm pelo menos 16 px. O tamanho de uma tag não pode tornar a condição do compromisso ilegível.

## Aplicação

- Uma H1 por página; H2 e H3 refletem estrutura de conteúdo, não apenas tamanho.
- Chamada grande para abertura e pitch. Painel operacional começa pelo contexto da tarefa.
- Títulos à esquerda; caixa de frase. Siglas como IA e IDs preservam a grafia canônica.
- Tracking aproximado de −0,02 em somente em chamadas grandes. Corpo e tabelas com tracking normal.
- Coluna de documentos com 65–75 caracteres como referência; entrelinha confortável e links de origem próximos.
- Usar `font-variant-numeric: lining-nums tabular-nums` em números comparáveis; tabelas numéricas alinhadas à direita.
- Moedas e unidades explícitas: US$ 350 mil, 12.420 m³, 29 de 30 dias. Não trocar falta por zero.
- Evitar truncar estado, prazo e ação. Metadados extensos podem quebrar linha ou ter detalhe acessível sem depender de hover.
- O wordmark dos SVGs já está em curvas; não reconstruí-lo como um título HTML.

## Carregamento

`assets/fonts/fonts.css` declara ambas as famílias com `font-display: swap`. Há WOFF2 para uso e TTF de origem para reconstruir os vetores. A galeria usa caminhos relativos e funciona por servidor estático. Em produção, carregar apenas os recursos utilizados; TTF e referências PNG não precisam entrar no bundle público.

Verificar os glifos “Água, evidência, obrigação, revisão, ação, ã, ç, ê, US$, m³, 0/O, 1/l/I” no navegador real. Versões e hashes estão em `assets/fonts/provenance.json`.
