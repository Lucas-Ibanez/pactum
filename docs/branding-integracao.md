# Branding integrado

Fonte imutável: brandingRoot/design/branding/, resolvida em orquestracao/insumos.json. Espelho integral em design/branding/; mestre README.md. O verificador Python original foi inspecionado: apenas lê manifesto, SVGs, links, tokens/fontes e fixture; executado na raiz original com código 0. Não reconstrói assets nem verifica o motor do produto.

`npm run marca:gerar` lê pactum.tokens.json com esquema próprio real, gera src/estilos/tokens.css e copia somente a allowlist: horizontal-reverse.svg, dois WOFF2, fonts.css e duas OFL. Metadados em orquestracao/proveniencia/marca.json. Não publica TTF, PNG, galeria, scripts, fixture ou demais 39 SVGs.

app.css importa Tailwind e tokens.css. O gerador usa os valores JSON, a única ponte oficial tailwind-v4.theme.css e as declarações fonts.css oficiais com URLs adaptadas para /branding/assets/fonts/. Tailwind/Vite processam @theme; não é servido cru. Não carrega pactum.css/ponte concorrente ou fontes Fontsource. O CSS público original permanece íntegro para proveniência, sem segundo carregamento.

O import CSS absoluto de public foi recusado pelo resolvedor Tailwind no primeiro build. A adaptação no gerador resolveu esse problema sem editar o kit. O produto usa somente duração standard (180 ms); redução de movimento desativa tudo, incluindo pseudo-elementos e View Transitions.

Logo horizontal reverse sem slogan no cabeçalho grafite, com respiro e proporção preservados. Slogan existe em texto HTML. IBM Plex Sans nos textos e Mono nos IDs; sem síntese de pesos. Não há temas alternativos ou variantes extras publicadas.

`marca:verificar` compara geração esperada, hashes públicos, imports e preferência de movimento; depois de build compara os seis assets do dist/. O smoke verifica naturalWidth, FontFaceSet carregado, requisições locais, teclado, foco, tabela e axe em 1440/1280/390. Resultados da galeria do kit não são usados como prova do aplicativo. WCAG integral e compreensão humana não foram declaradas.
