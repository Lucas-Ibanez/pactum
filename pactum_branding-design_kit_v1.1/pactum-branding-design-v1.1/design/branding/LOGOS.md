# Sistema de logos

## Fonte aprovada

`references/logo-aprovado.png` é a seleção explícita do usuário. O símbolo tem duas peças, contorno aproximadamente quadrado arredondado e encaixe central curvo. As explorações em losango, triângulo e oval não pertencem a este kit.

As outras duas pranchas em `references/` mostram as composições aprovadas. Os SVGs são vetores reais com paths; a tipografia foi composta em IBM Plex Sans 500/400 e convertida em curvas. A referência gerada não é uma prova de reprodução exata de uma fonte. Este kit normaliza as letras com a família especificada.

## Catálogo

Todos os arquivos ficam em `assets/logos/svg/`, com nomes `pactum-{layout}-{scheme}.svg`.

| Layout | Uso |
|---|---|
| `symbol` | Ícone, avatar, identificação compacta |
| `wordmark` | Nome isolado, uso excepcional quando o símbolo já está presente |
| `horizontal` | Versão principal para interface e documentos |
| `vertical` | Capa ou espaço com proporção vertical |
| `horizontal-tagline` | Horizontal com “Compromissos em operação.” |
| `vertical-tagline` | Vertical com o slogan principal |
| `horizontal-full` | Horizontal com ambas as assinaturas |
| `vertical-full` | Vertical com ambas as assinaturas; complementar em duas linhas |

| Scheme | Cores e fundo indicado |
|---|---|
| `color` | Símbolo íris, nome tinta, apoio cinza violeta; fundo claro |
| `reverse` | Símbolo lilás, nome branco, apoio lilás; fundo grafite |
| `black` | Todas as partes pretas; fundo branco/claro |
| `white` | Todas as partes brancas; fundo preto/escuro |
| `currentcolor` | Uma cor herdada do contexto; SVG inline ou máscara CSS |

São 8 composições × 5 esquemas = **40 SVGs**. `assets/logos/manifest.json` contém caminhos, proporções e fundos indicados. Os arquivos têm fundo transparente; o fundo da prancha não está embutido.

## Aplicação

Use `horizontal-reverse` no cabeçalho grafite e `horizontal-color` em superfície clara. Preserve a proporção com `height: auto`; nunca definir largura e altura incompatíveis. Mantenha a marca estática ao navegar.

O arquivo `currentcolor` carregado como `<img>` não herda a cor do elemento pai. Para esse caso, usar uma variante de cor explícita. `currentColor` é para inclusão inline ou máscara; `examples/PactumMark.tsx` demonstra a opção inline.

## Área de proteção e mínimos operacionais

Considere **S** a altura do símbolo. Área de proteção externa mínima: **S/4** em cada lado. Os SVGs contêm apenas o respiro interno da composição; o layout deve reservar a área externa.

| Versão | Tamanho mínimo sugerido para o kit |
|---|---|
| Símbolo isolado | 24 px; preferir 32 px ou mais |
| Horizontal sem slogan | 144 px de largura |
| Vertical sem slogan | 144 px de largura |
| Horizontal com slogan | 360 px de largura |
| Vertical com slogan | 320 px de largura |
| Composição completa | 480 px horizontal / 360 px vertical |

Esses mínimos são especificações de partida, não resultados de pesquisa. Conferir a leitura no dispositivo real; em espaços menores, trocar para a composição sem slogan. Não reduzir uma assinatura até ficar ilegível. Favicon de 16 px exige avaliação óptica específica; o kit não declara esse tamanho aprovado.

## Integridade do desenho

- Não esticar, inclinar, girar, recortar ou separar as duas peças.
- Não mudar a folga central, proporções ou arredondamentos em cada aplicação.
- Não usar degradê, textura, contorno, relevo ou sombra na marca.
- Não trocar as palavras por texto reconstruído com fonte aproximada.
- Não aplicar filtros CSS para transformar um SVG preto em roxo.
- Preservar a mesma cor nas duas peças dentro de cada símbolo.

## Acessibilidade

Em `<img>`, usar `alt="Pactum"` quando a marca identifica a organização. Se o nome já estiver visível junto ao símbolo, usar `alt=""` para a imagem decorativa. Um link para a visão geral pode ter nome acessível “Pactum — Visão geral”. As frases necessárias à compreensão também devem existir em HTML, fora da imagem, quando fizerem parte do conteúdo da página.

## Geometria e reconstrução

`assets/logos/master/symbol.json` é a geometria mestre, com duas paths e viewBox 1000 × 1000. Foi obtida do quadrante preto da referência, com suavização de contorno por curvas, sem incorporar texturas do PNG. A procedência consta no arquivo.

`scripts/rebuild_logos.py` recompõe todos os lockups a partir dessa geometria e das fontes TTF incluídas. Não é necessário executá-lo para consumir os SVGs. O uso normal no frontend não depende de Python, fontes externas ou bibliotecas de vetorização.
