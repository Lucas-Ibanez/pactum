# Pactum — guia completo do kit de branding e design v1.1

**Projeto:** Norte Compass · **Responsável:** Lucas Ibanez · **Data:** 30/11/2026  
**Pacote documentado:** `pactum_branding-design_kit_v1.1.zip`  
**Base deste guia:** estrutura e conteúdo efetivamente conferidos no ZIP, com 93 arquivos, dos quais 40 são logos em SVG.

[Abrir o ZIP documentado](https://chatgpt.com/library?file_id=libfile_8b7a503aa58c8191956fcbd5663e72da&account_id=4a422422-5e4a-45c2-9401-29f68727fcb6)

Este documento explica o que o pacote contém, como navegar por ele e como cada parte contribui para construir o frontend da Pactum. É um guia externo de consulta; não modifica o ZIP nem redefine a identidade aprovada.

## Índice

1. [O que é o kit](#1-o-que-é-o-kit)
2. [Como entender os caminhos](#2-como-entender-os-caminhos)
3. [Arquitetura de navegação do agente](#3-arquitetura-de-navegação-do-agente)
4. [Arquivos da raiz](#4-arquivos-da-raiz)
5. [Guias especializados de design e branding](#5-guias-especializados-de-design-e-branding)
6. [Logos e variações em SVG](#6-logos-e-variações-em-svg)
7. [Fontes e hierarquia tipográfica](#7-fontes-e-hierarquia-tipográfica)
8. [Tokens e estilos](#8-tokens-e-estilos)
9. [Exemplos de implementação](#9-exemplos-de-implementação)
10. [Galeria e referências visuais](#10-galeria-e-referências-visuais)
11. [Verificações e relatórios](#11-verificações-e-relatórios)
12. [Scripts e manutenção](#12-scripts-e-manutenção)
13. [Como levar o kit para o projeto](#13-como-levar-o-kit-para-o-projeto)
14. [Como consultar o kit por tarefa](#14-como-consultar-o-kit-por-tarefa)
15. [Prompt para iniciar o agente](#15-prompt-para-iniciar-o-agente)
16. [Erros de uso a evitar](#16-erros-de-uso-a-evitar)
17. [Checklist de uso](#17-checklist-de-uso)
18. [Inventário completo dos arquivos](#18-inventário-completo-dos-arquivos)

## 1. O que é o kit

O pacote reúne a **identidade da Pactum e uma especificação de design utilizável por uma IA de código**. Ele conecta escolhas de marca a arquivos concretos: logos, fontes, cores, medidas, componentes, estados, movimento e orientações de tela.

Sua função é reduzir decisões visuais improvisadas durante a implementação. O agente encontra tanto o que deve preservar quanto os recursos que pode consumir diretamente.

### Identidade registrada

| Elemento | Definição |
|---|---|
| Nome | Pactum |
| Slogan | Compromissos em operação. |
| Assinatura complementar | Clareza para acompanhar. Evidência para agir. |
| Estilo | Minimalismo Técnico / Swiss Tech, com Futurismo Sóbrio |
| Paleta | Grafite + Íris, com aplicações neutras em preto e branco |
| Tipografia | IBM Plex Sans e IBM Plex Mono |
| Símbolo | Duas peças arredondadas com encaixe central curvo |
| Principal no cabeçalho escuro | Logo horizontal em versão `reverse`, sem slogan |

### O que cada camada entrega

| Camada | Contribuição para a construção |
|---|---|
| Marca | Mantém nome, frases e símbolo consistentes |
| Direção visual | Define organização, hierarquia, respiro e linguagem da interface |
| Ativos | Fornece SVGs e fontes locais prontos para consumo |
| Tokens | Centraliza valores e papéis de cor, tipografia, espaçamento e movimento |
| Padrões | Orienta componentes, telas, estados, responsividade e acessibilidade |
| Exemplos | Mostra como integrar marca e movimento ao código |
| Verificação | Registra conferências e permite verificar a integridade da entrega |

O ZIP **não contém o aplicativo completo nem o conjunto canônico integral de eventos e documentos do MVP**. A interface precisa ser conectada ao motor e aos dados do projeto. A galeria demonstra o design; o fixture apresenta apenas um recorte sintético.

### Aprovado e especificado

Nome, frases, paleta, fontes, hierarquia, símbolo e composições foram escolhidos na conversa. Medidas de proteção, tamanhos mínimos, raios, estados, durações e pontos de quebra foram especificados para operacionalizar a implementação. Essa distinção aparece nos guias: uma decisão prática do kit não equivale a validação com usuários.

## 2. Como entender os caminhos

Ao extrair o ZIP, a pasta externa se chama **`pactum-branding-design-v1.1/`**. Ela é a raiz da distribuição. Todos os caminhos deste guia são relativos a essa pasta, salvo indicação diferente.

| Referência | Exemplo | Significado |
|---|---|---|
| Raiz da distribuição | `AGENT.md` | Arquivo diretamente dentro da pasta extraída |
| Pasta especializada | `design/branding/` | Base dos documentos e recursos de design |
| Caminho completo no kit | `design/branding/assets/logos/svg/pactum-horizontal-color.svg` | Arquivo real dentro da distribuição |
| Caminho curto nos guias internos | `assets/logos/svg/` | Caminho relativo a `design/branding/` |
| Destino público sugerido no aplicativo | `public/branding/` | Local para cópias dos recursos necessários ao navegador |
| URL do aplicativo após essa cópia | `/branding/styles/pactum.css` | Endereço servido pelo frontend; não é o caminho de documentação |

**Exemplo:** quando `LOGOS.md` menciona `assets/logos/manifest.json`, o caminho completo dentro do kit é `design/branding/assets/logos/manifest.json`.

Preserve a estrutura interna. CSS, fontes, galeria e scripts usam relações entre pastas; mover apenas um arquivo pode quebrar suas referências.

## 3. Arquitetura de navegação do agente

O fluxo foi organizado em três níveis:

| Nível | Caminho | Responsabilidade |
|---|---|---|
| Entrada | `AGENT.md` | Encaminha o agente ao sistema de design |
| Arquivo mestre | `design/branding/README.md` | Explica como navegar, selecionar guias e usar os recursos |
| Conteúdo especializado | Guias e recursos em `design/branding/` | Fornece as regras e os arquivos da tarefa |

### Diferença entre os documentos de orientação

- **`AGENT.md`:** fica na raiz do projeto. É curto e direciona a leitura.
- **`design/branding/README.md`:** é o arquivo mestre. Organiza o kit inteiro.
- **`design/branding/AGENT_RULES.md`:** contém regras práticas para o agente implementar o frontend.
- **`design/branding/DESIGN.md`:** descreve a direção visual e a experiência que a interface deve seguir.

O arquivo mestre ensina **como usar a pasta**. `DESIGN.md` ensina **como o produto deve ser apresentado**. `AGENT_RULES.md` orienta **como o agente deve trabalhar ao implementar essa apresentação**.

### Primeira leitura recomendada

1. Leia `AGENT.md`.
2. Leia integralmente `design/branding/README.md`.
3. Leia `AGENT_RULES.md` e `DESIGN.md`, dentro da pasta especializada.
4. Consulte os guias da tarefa antes de editar os componentes.
5. Use os ativos existentes e conecte a interface aos dados canônicos.
6. Confira o resultado visual e as verificações pertinentes.

Não dependa de leitura automática do arquivo de entrada: ao iniciar uma sessão, peça explicitamente que o agente leia o `AGENT.md` da raiz e siga o encaminhamento.

## 4. Arquivos da raiz

| Caminho | O que contém | Como ajuda |
|---|---|---|
| `AGENT.md` | Contexto mínimo e link para o arquivo mestre | Evita concentrar toda a documentação na raiz e estabelece uma entrada clara |
| `README.md` | Apresentação da distribuição e instruções iniciais | Ajuda você a extrair, entender e integrar o pacote |
| `MANIFEST.json` | Caminhos, tamanhos e hashes SHA-256 | Permite conferir se a entrega está íntegra |

O manifesto da raiz descreve **92 arquivos**. O ZIP contém **93** porque o próprio `MANIFEST.json` não inclui um hash de si mesmo.

O `README.md` da raiz é um documento de distribuição. Ele não precisa substituir o README já existente do aplicativo. Da mesma forma, se o projeto já tiver um `AGENT.md`, incorpore o encaminhamento à documentação existente, preservando suas demais instruções.

## 5. Guias especializados de design e branding

Todos os caminhos da tabela abaixo estão dentro de `design/branding/`.

| Arquivo | O que ensina | Aplicação prática |
|---|---|---|
| `README.md` | Navegação, ordem de leitura, recursos e manutenção | Primeiro documento especializado que o agente deve ler |
| `AGENT_RULES.md` | Regras, prioridades, limites e sequência de implementação | Orienta o trabalho do agente sem duplicar o motor de domínio |
| `DESIGN.md` | Princípios visuais, estrutura, densidade, hierarquia e critérios de conclusão | Base para decisões de layout e organização da interface |
| `BRAND.md` | Nome, slogan, assinatura, descritor e tom verbal | Mantém a escrita e a apresentação institucional consistentes |
| `LOGOS.md` | Catálogo, variantes, fundos, proteção e mínimos | Ajuda a escolher a logo correta e preservá-la |
| `COLORS.md` | Paleta, cores semânticas, interação e contraste | Evita cores soltas e interpretações incorretas dos estados |
| `TYPOGRAPHY.md` | Famílias, pesos, tamanhos, entrelinhas e carregamento | Mantém títulos, corpo, tabelas e metadados coerentes |
| `MOTION.md` | Intenção, tempos, deslocamentos e movimento reduzido | Cria fluidez sem efeitos que atrapalhem a leitura |
| `COMPONENTS.md` | Anatomia de controles, cartões, estados, tabelas e detalhes | Orienta a construção dos componentes reutilizáveis |
| `SCREEN_BLUEPRINTS.md` | Organização das telas e comportamento responsivo | Transforma o briefing em estrutura de navegação e conteúdo |
| `CONTENT.md` | Conteúdo correto do recorte inicial e limites de interpretação | Impede que o frontend invente resultados ou revele fatos futuros |
| `ACCESSIBILITY.md` | Contraste, teclado, foco, alvos, semântica e movimento | Orienta o acesso à interface por diferentes formas de interação |
| `IMPLEMENTATION.md` | Cópia dos recursos, estilos, componentes e integração | Faz a ponte entre documentação e arquivos utilizados pelo navegador |
| `PROMPT_PARA_AGENTE.md` | Pedido estruturado para iniciar a implementação | Pode ser usado como base para a primeira tarefa da IA de código |
| `SOURCES.md` | Materiais consultados, origem e limites das decisões | Permite rastrear de onde veio cada conjunto de orientações |
| `CHANGELOG.md` | Histórico das versões 1.0.0 e 1.1.0 | Explica a reorganização sem sugerir mudança dos ativos aprovados |

### Como os guias se complementam

Ao construir um cartão, por exemplo: `DESIGN.md` orienta a hierarquia; `COMPONENTS.md` define sua anatomia; `COLORS.md` e `TYPOGRAPHY.md` definem a expressão visual; `CONTENT.md` limita o que pode ser afirmado; `ACCESSIBILITY.md` orienta os meios de acesso; `MOTION.md` trata de sua transição.

Não é necessário reler tudo a cada edição pequena. A leitura inicial estabelece a base; nas tarefas seguintes, consulte os guias diretamente relacionados à alteração.

## 6. Logos e variações em SVG

### Onde estão

| Caminho | Função |
|---|---|
| `design/branding/assets/logos/svg/` | Os 40 SVGs prontos para uso |
| `design/branding/assets/logos/manifest.json` | Catálogo estruturado das logos, com caminhos, proporções e esquemas |
| `design/branding/assets/logos/master/symbol.json` | Geometria mestre do símbolo, usada para reconstruir os vetores |

Os SVGs têm fundo transparente. O símbolo foi vetorizado a partir da referência aprovada e as letras foram compostas em IBM Plex Sans real, convertidas em curvas. Por isso, a logo não depende de uma fonte instalada para ser exibida corretamente. O conteúdo normal da interface continua precisando das fontes locais.

### Como ler o nome de um arquivo

O padrão é **`pactum-{layout}-{scheme}.svg`**.

Exemplo: `pactum-horizontal-tagline-reverse.svg` significa marca Pactum, composição horizontal, com slogan principal, em cores para fundo escuro.

### As oito composições

| Trecho `layout` | Conteúdo | Uso típico |
|---|---|---|
| `symbol` | Apenas o símbolo | Identificação compacta, avatar ou ícone |
| `wordmark` | Apenas o nome Pactum | Situação em que o símbolo já está presente no contexto |
| `horizontal` | Símbolo ao lado do nome | Cabeçalho da interface e documentos |
| `vertical` | Símbolo acima do nome | Capa ou espaço vertical |
| `horizontal-tagline` | Horizontal com o slogan principal | Material institucional com largura suficiente |
| `vertical-tagline` | Vertical com o slogan principal | Abertura e apresentação da marca |
| `horizontal-full` | Horizontal com slogan e assinatura complementar | Composição institucional ampla |
| `vertical-full` | Vertical com slogan e assinatura complementar | Pitch e capa com área de leitura |

### Os cinco esquemas

| Trecho `scheme` | Tratamento | Fundo / modo de uso |
|---|---|---|
| `color` | Símbolo íris, nome escuro, apoio cinza violeta | Superfície clara |
| `reverse` | Símbolo lilás, nome branco, apoio lilás | Grafite ou superfície escura adequada |
| `black` | Tudo preto | Branco ou fundo claro apropriado |
| `white` | Tudo branco | Preto ou fundo escuro apropriado |
| `currentcolor` | Uma cor herdada do contexto | Inclusão inline ou máscara CSS |

As oito composições combinadas aos cinco esquemas formam os 40 arquivos. O inventário no fim deste guia lista todos os nomes.

### Escolhas rápidas

| Necessidade | Arquivo em `design/branding/assets/logos/svg/` |
|---|---|
| Cabeçalho grafite do produto | `pactum-horizontal-reverse.svg` |
| Logo principal em fundo claro | `pactum-horizontal-color.svg` |
| Documento preto e branco | `pactum-horizontal-black.svg` |
| Símbolo isolado em íris | `pactum-symbol-color.svg` |
| Apresentação vertical completa em fundo escuro | `pactum-vertical-full-reverse.svg` |

Uma imagem externa carregada com `<img>` não herda a cor CSS do pai através de `currentColor`. Para `<img>`, prefira uma variante explícita de cor. O exemplo `PactumMark.tsx` demonstra o símbolo inline quando a herança de cor for necessária.

Preserve proporção, folga central e desenho. Consulte `LOGOS.md` antes de reduzir assinaturas; em áreas pequenas, use a versão sem slogan. A área de proteção e os mínimos definidos no kit precisam continuar presentes no layout.

## 7. Fontes e hierarquia tipográfica

### Arquivos de fonte

| Caminho dentro de `design/branding/assets/fonts/` | O que é | Uso |
|---|---|---|
| `IBMPlexSans-Variable.woff2` | Fonte Sans variável para navegador | Títulos, conteúdo, navegação, tabelas e controles |
| `IBMPlexMono-Regular.woff2` | Fonte Mono regular para navegador | Identificadores e referências técnicas curtas |
| `fonts.css` | Declarações `@font-face` | Carrega as famílias com nomes, pesos e caminhos consistentes |
| `OFL-Sans.txt` | Licença da Sans | Preservar com a distribuição da fonte |
| `OFL-Mono.txt` | Licença da Mono | Preservar com a distribuição da fonte |
| `provenance.json` | Origem, versão e hashes dos WOFF2 | Ajuda a rastrear quais arquivos foram incluídos |
| `source/IBMPlexSans-Variable.ttf` | Fonte Sans de origem | Reconstrução dos SVGs e manutenção dos ativos |
| `source/IBMPlexMono-Regular.ttf` | Fonte Mono de origem | Preservação da fonte de origem e manutenção |

WOFF2 é o formato destinado ao uso normal no navegador. Os TTF não precisam ser publicados junto ao aplicativo para exibir a identidade.

### Onde está a hierarquia

`TYPOGRAPHY.md` explica cada papel e sua aplicação; `tokens/pactum.tokens.json` registra os valores estruturados; `tokens/pactum.tokens.css` os disponibiliza como variáveis CSS.

Como referência: corpo 16/24 px; H1 32/40 px; H2 24/32 px; H3 18/26 px; metadados secundários 12/18 px. A chamada de apresentação usa 56/64 px no desktop. Há adaptações específicas para telas menores.

Não confunda o wordmark em curvas com o texto da interface. A marca usa um arquivo gráfico; títulos, mensagens e documentos usam texto real com as fontes carregadas.

## 8. Tokens e estilos

### O que é um token

É um valor de design nomeado para ser reutilizado no código. Em vez de definir um roxo diferente em cada botão, o componente usa um papel como `--p-primary`. Em vez de repetir medidas arbitrárias, usa os espaçamentos e durações do kit.

### Arquivos

| Caminho | Papel | Como contribui |
|---|---|---|
| `design/branding/tokens/pactum.tokens.json` | Fonte estruturada dos valores | Centraliza identidade, temas, medidas e movimento |
| `design/branding/tokens/pactum.tokens.css` | Variáveis CSS `--p-*` | Permite consumir os papéis diretamente nos componentes |
| `design/branding/styles/pactum.css` | Estilos de referência | Aplica tipografia, superfícies, botões, campos, estados, tabelas, foco e redução de movimento |
| `design/branding/styles/tailwind-v4.theme.css` | Ponte opcional para Tailwind | Relaciona papéis do kit aos nomes de tema usados no projeto |

O JSON usa um formato próprio documentado. Ele não se apresenta como um formato universal de exportação para qualquer ferramenta de design.

### Seções do JSON

| Seção | Conteúdo |
|---|---|
| `meta` | Versão, formato e distinção entre escolhas aprovadas e extensões operacionais |
| `brand` | Nome e frases exatas |
| `palette` | Cores primitivas da identidade e neutros |
| `semanticThemes` | Papéis de cor em contextos claro e escuro |
| `typography` | Famílias, escala e adaptações para telas menores |
| `spacingRem` | Escala de espaçamento |
| `radiiPx` | Raios de cantos |
| `breakpointsPx` | Pontos de quebra de referência |
| `motion` | Durações, easing, deslocamentos e regra de movimento reduzido |
| `shadows` | Sombras de referência para superfícies sobrepostas |

### Exemplo de consumo

```css
.obligation-panel {
  color: var(--p-text);
  background: var(--p-surface);
  border: 1px solid var(--p-border);
  border-radius: var(--p-radius-md);
  padding: var(--p-space-6);
}
```

O exemplo depende de carregar os tokens; é uma demonstração de consumo, não um arquivo adicional do ZIP.

### Como usar os estilos

`styles/pactum.css` importa as fontes e os tokens por caminhos relativos. A classe `.pactum-ui` delimita os estilos da interface. O atributo `data-pactum-theme="dark"` permite um contexto escuro em uma região, como o cabeçalho; não obriga implementar um seletor global de tema.

Se o projeto já tem componentes acessíveis, aplique os tokens a esses componentes. Os estilos de referência ajudam na aparência, mas não substituem lógica, semântica, teclado ou gerenciamento de foco.

A ponte Tailwind deve ser processada pelo compilador do projeto. Não deve ser carregada isoladamente no navegador como se substituísse o build do Tailwind.

## 9. Exemplos de implementação

| Caminho | O que demonstra | Como usar |
|---|---|---|
| `design/branding/examples/PactumLogo.tsx` | Logo externa em React, com composição e esquema explícitos | Adaptar ou incorporar ao projeto, conferindo a base pública dos ativos |
| `design/branding/examples/PactumMark.tsx` | Símbolo inline em `currentColor` | Usar quando a marca precisa herdar uma cor controlada do contexto |
| `design/branding/examples/motion.mjs` | Entrada visual com Web Animations API e movimento reduzido | Aplicar após uma interação e usar a função de limpeza quando pertinente |
| `design/branding/examples/ui-fixture.json` | Recorte sintético do estado E00 | Conferir aparência dos componentes, sem substituir os dados do caso |

Os exemplos React não constituem uma aplicação pronta. Devem ser integrados às convenções, caminhos e dependências do repositório.

### Movimento

O helper de movimento funciona sem uma biblioteca externa obrigatória. A orientação é usar transições curtas para foco, seleção e abertura de detalhes, preservando a leitura. Com redução de movimento, os deslocamentos são removidos.

O arquivo `MOTION.md` explica a intenção e os presets. `motion.mjs` demonstra uma implementação. Tokens e CSS disponibilizam os valores e o tratamento visual relacionado.

Não usar animação de contagem de dinheiro ou volume: valores intermediários não são fatos do caso. O motor muda o estado; a animação apenas apresenta a mudança.

### Fixture

`ui-fixture.json` está identificado com `fixtureOnly: true`. Ele não contém a história inteira, todos os documentos nem as regras necessárias ao replay. Sua função é permitir que um componente seja examinado com conteúdo coerente de exemplo.

## 10. Galeria e referências visuais

### Galeria navegável

`design/branding/preview.html` apresenta logos, esquemas de cor, amostras tipográficas, componentes sintéticos e um teste de transição. Ela ajuda a inspecionar os recursos antes de integrá-los ao aplicativo.

Para abrir, entre na raiz da pasta extraída, onde estão `AGENT.md` e `design/`, e execute:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Depois, acesse:

```text
http://127.0.0.1:8000/design/branding/preview.html
```

No Windows, se o comando disponível for `py`, substitua `python3` por `py`. Os comandos pressupõem Python instalado. Para encerrar o servidor, use `Ctrl+C` no terminal.

Use um servidor local: abrir o HTML diretamente por duplo clique pode impedir o carregamento do módulo JavaScript. Esse módulo participa da montagem da galeria.

### Referências preservadas

| Caminho | Papel |
|---|---|
| `design/branding/references/logo-aprovado.png` | Prancha do símbolo escolhido, com quatro aplicações |
| `design/branding/references/variacoes-cor-aprovadas.png` | Prancha das composições em Grafite + Íris |
| `design/branding/references/variacoes-neutras-aprovadas.png` | Prancha das composições em preto e branco |
| `design/branding/references/identidade-aprovada-v1.md` | Registro anterior de nome, frases, paleta e tipografia |

As referências ajudam a compreender as decisões e a comparar a identidade. Para inserir a marca no frontend, use os SVGs. As pranchas geradas não são fontes exatas de medidas, letras ou cores de pixels para copiar automaticamente.

## 11. Verificações e relatórios

| Caminho em `design/branding/qa/` | O que registra | Como interpretar |
|---|---|---|
| `VERIFICATION.md` | Resumo das verificações e seus limites | Melhor ponto de entrada para saber o que foi conferido |
| `browser-report.json` | Resultados da galeria, fontes, esquemas, foco, movimento e limites dos SVGs | Evidência técnica sobre os recursos testados |
| `contrast-report.json` | Pares de cor, razões de contraste e metas | Ajuda a conferir as combinações declaradas |
| `preview-1440.png` | Captura da galeria em largura de 1440 px | Referência visual de desktop |
| `preview-360.png` | Captura da galeria em largura de 360 px | Referência visual de celular |
| `structure-v1.1-report.json` | Conferência da reorganização, recursos preservados e galeria no novo caminho | Explica o que foi verificado especificamente na versão 1.1 |

Os relatórios registram conferências já executadas. Não são testes que continuam rodando nem certificam o frontend que será construído.

A versão 1.1 preservou os recursos da versão anterior e verificou a nova estrutura. Por isso, alguns materiais visuais ainda mostram o identificador 1.0.0: o conteúdo visual foi mantido, enquanto a organização da distribuição passou a 1.1.0.

Os resultados não substituem verificações de teclado, foco, contraste contextual, compreensão e responsividade no aplicativo real. Uma composição pode usar cores aprovadas e ainda ficar ilegível se for reduzida demais ou aplicada sobre um fundo inadequado.

## 12. Scripts e manutenção

Todos os comandos a seguir devem ser executados a partir da raiz da distribuição. No Windows, adapte `python3` para `py` se necessário.

| Arquivo em `design/branding/scripts/` | Função | Quando usar |
|---|---|---|
| `verify_package.py` | Confere checksums, SVGs, textos de marca, recursos e referências locais | Ao receber a distribuição e antes de integrá-la |
| `build_tokens.py` | Regenera CSS de tokens e ponte Tailwind a partir do JSON | Após alterações intencionais dos valores suportados pelo gerador |
| `rebuild_logos.py` | Recompõe os SVGs a partir da geometria e das fontes de origem | Apenas quando for necessário reconstruir os ativos |
| `requirements-build.txt` | Dependências Python da reconstrução de logos | Para preparar o ambiente de manutenção dos vetores |
| `refresh_manifest.py` | Recalcula a relação de arquivos e hashes | Após alterações intencionais já revisadas |

### Conferir a entrega recebida

```bash
python3 design/branding/scripts/verify_package.py
```

O verificador usa a biblioteca padrão do Python e não precisa das dependências de reconstrução das logos. Execute-o com o `MANIFEST.json` original na raiz da distribuição.

### Regenerar estilos após editar os tokens

```bash
python3 design/branding/scripts/build_tokens.py
```

Mantenha JSON, CSS e guias consistentes. Se a mudança alterar a estrutura ou um aspecto não parametrizado pelo gerador, o próprio script também pode precisar ser ajustado. Regenerar não substitui a inspeção do resultado.

### Reconstruir as logos, somente se necessário

Prepare um ambiente Python para as dependências e execute:

```bash
python3 -m pip install -r design/branding/scripts/requirements-build.txt
python3 design/branding/scripts/rebuild_logos.py
```

Não é preciso executar esses comandos para usar as logos: os 40 SVGs já estão no pacote. A fonte Mono de origem é preservada no kit, mas os lockups utilizam a Sans.

### Atualizar a integridade após uma mudança deliberada

```bash
python3 design/branding/scripts/refresh_manifest.py
python3 design/branding/scripts/verify_package.py
```

Atualizar hashes significa registrar os novos bytes. Isso não demonstra que uma mudança esteja correta, aprovada ou visualmente boa. Se houver divergência inesperada no pacote original, investigue a causa antes de atualizar o manifesto.

## 13. Como levar o kit para o projeto

### Etapa A — conferir a distribuição

Extraia o ZIP, leia o README da raiz e execute a verificação de integridade antes de mesclar instruções ou editar os arquivos.

### Etapa B — instalar a documentação no repositório

| Origem na distribuição | Destino no projeto | Observação |
|---|---|---|
| `AGENT.md` | Raiz do projeto | Mesclar o encaminhamento se já existir um arquivo equivalente |
| `design/branding/` | `design/branding/` | Preservar a estrutura interna |
| `README.md` da distribuição | Referência para instalação | Não precisa substituir o README do aplicativo |
| `MANIFEST.json` da distribuição | Preservar com a entrega original para auditoria | Não substitui manifesto, lockfile ou configuração do aplicativo |

Evite uma camada extra desnecessária, como colocar `AGENT.md` dentro de `projeto/pactum-branding-design-v1.1/`. Para a arquitetura pretendida, o arquivo de entrada deve ficar na raiz do repositório e apontar para `design/branding/README.md`.

Depois de mesclar o arquivo de entrada ou adaptar a documentação, os checksums podem mudar. A verificação original descreve a distribuição recebida; não deve ser interpretada como um teste geral do repositório integrado.

### Etapa C — disponibilizar os recursos ao navegador

A documentação permanece em `design/branding/`. Os recursos necessários ao frontend podem ser copiados para uma base pública, conforme `IMPLEMENTATION.md`:

| Origem | Destino sugerido |
|---|---|
| SVGs selecionados em `design/branding/assets/logos/svg/` | `public/branding/assets/logos/svg/` |
| WOFF2 e `fonts.css` em `design/branding/assets/fonts/` | `public/branding/assets/fonts/` |
| `design/branding/tokens/pactum.tokens.css` | `public/branding/tokens/pactum.tokens.css` |
| `design/branding/styles/pactum.css` | `public/branding/styles/pactum.css` |

Essa organização preserva os imports relativos dos estilos. O agente também pode usar o pipeline de estilos existente, desde que adapte os caminhos de forma consistente.

No modelo de pasta pública, o aplicativo carrega `/branding/styles/pactum.css` e usa, por exemplo, `/branding/assets/logos/svg/pactum-horizontal-reverse.svg`.

Os TTF de origem, as pranchas PNG, os relatórios e a galeria não precisam ser publicados no aplicativo. Eles continuam úteis no repositório de design. Publicar somente o necessário evita transferir o pacote inteiro ao usuário final.

### Etapa D — construir por prioridade

1. Aplicar fontes, tokens e logo principal.
2. Construir cabeçalho, navegação e estrutura responsiva.
3. Construir componentes e o estado inicial com conteúdo correto.
4. Conectar os componentes ao domínio e aos documentos canônicos.
5. Implementar detalhes, evidências e navegação da história.
6. Conferir acesso por teclado, foco, erros e diferentes larguras.
7. Aplicar movimento discreto e conferir a preferência de redução.
8. Revisar a interface com os guias e testar o aplicativo real.

## 14. Como consultar o kit por tarefa

| Quero… | Consultar primeiro | Arquivos que ajudam a executar |
|---|---|---|
| Entender o pacote | `AGENT.md` e arquivo mestre | `design/branding/README.md` |
| Colocar a marca no cabeçalho | `LOGOS.md` e `IMPLEMENTATION.md` | SVG horizontal adequado e `PactumLogo.tsx` |
| Criar uma capa | `BRAND.md` e `LOGOS.md` | SVG vertical ou composição completa |
| Definir cores de um componente | `COLORS.md` | Tokens JSON/CSS e relatório de contraste |
| Ajustar títulos e textos | `TYPOGRAPHY.md` | Fontes locais e escala tipográfica |
| Construir a visão geral | `DESIGN.md`, `SCREEN_BLUEPRINTS.md` e `CONTENT.md` | Componentes ligados ao estado canônico |
| Montar um cartão de obrigação | `COMPONENTS.md` e `CONTENT.md` | Estilos e fixture apenas para prototipação visual |
| Animar um painel | `MOTION.md` e `ACCESSIBILITY.md` | `examples/motion.mjs` e tokens de duração |
| Conferir o símbolo escolhido | `LOGOS.md` | Referência aprovada e SVGs |
| Entender a origem de uma decisão | `SOURCES.md` e `CHANGELOG.md` | Referências preservadas |
| Verificar o ZIP recebido | `qa/VERIFICATION.md` | Manifesto original e `verify_package.py` |

Nos caminhos curtos desta tabela, considere a base `design/branding/`.

## 15. Prompt para iniciar o agente

O pacote já contém um pedido detalhado em `design/branding/PROMPT_PARA_AGENTE.md`. Para encaminhar a leitura inicial, você pode usar:

> Leia o AGENT.md da raiz do projeto e siga seu encaminhamento para design/branding/README.md. Leia integralmente esse arquivo mestre e use sua ordem de navegação para consultar os guias da tarefa. Preserve a identidade, os SVGs, as fontes e os tokens fornecidos. Antes de implementar, examine o código e os dados canônicos do projeto. Construa a interface da Pactum com base nos blueprints e componentes, mantendo acessibilidade e movimento discreto. A galeria e o fixture são referências visuais, não o motor do MVP. Consulte design/branding/PROMPT_PARA_AGENTE.md para o roteiro completo.

Depois, acrescente a tarefa específica: implementar o cabeçalho, construir a visão geral, conectar uma obrigação ou revisar responsividade, por exemplo. O encaminhamento permanece o mesmo; o recorte de implementação muda.

## 16. Erros de uso a evitar

| Erro | Consequência | Ação adequada |
|---|---|---|
| Ler apenas o `AGENT.md` | O agente encontra o encaminhamento, mas não as regras visuais | Seguir para o arquivo mestre e seus guias |
| Confundir os dois READMEs | Misturar instruções de distribuição com orientação de design | Usar o da raiz para instalação; o especializado para trabalhar |
| Usar o PNG como logo do frontend | Perder nitidez e carregar fundo/prancha junto à marca | Usar o SVG adequado |
| Recriar o wordmark com outra fonte | Alterar a identidade entre aplicações | Usar o wordmark em curvas do kit |
| Reduzir a assinatura completa para o cabeçalho | Tornar o slogan ilegível | Usar horizontal sem slogan |
| Usar `currentcolor` em `<img>` esperando herança | A cor pode não corresponder ao contexto | Escolher variante explícita ou símbolo inline |
| Mover fontes e CSS sem revisar imports | Quebrar carregamento | Preservar a árvore ou adaptar todos os caminhos |
| Copiar as cinco variantes para a tela ao mesmo tempo | Criar excesso de identidade e recursos | Selecionar apenas a composição necessária |
| Adotar o fixture como base completa | Produzir uma demo sem o motor e os documentos corretos | Integrar os dados canônicos |
| Animar valores financeiros | Exibir números que nunca foram estados do caso | Aplicar o novo valor diretamente |
| Tratar íris como “conforme” | Confundir marca/seleção com resultado | Usar a semântica definida pelo domínio |
| Recalcular hashes diante de uma divergência inexplicada | Encobrir uma alteração não investigada | Conferir a causa antes da manutenção |
| Tomar o relatório do kit como validação do aplicativo | Ignorar problemas introduzidos na implementação | Testar novamente o frontend construído |

## 17. Checklist de uso

- [ ] Extraí o ZIP e identifiquei sua pasta externa.
- [ ] Entendi a entrada pela raiz e a navegação pelo arquivo mestre.
- [ ] Conferi o pacote original antes de integrar ou modificar arquivos.
- [ ] Preservei as instruções existentes ao incorporar o encaminhamento.
- [ ] Mantive a estrutura de `design/branding/`.
- [ ] Escolhi a logo apropriada ao espaço e ao fundo.
- [ ] Disponibilizei fontes locais, tokens e estilos com caminhos válidos.
- [ ] Li os guias de componentes, telas e conteúdo da tarefa.
- [ ] Mantive os exemplos separados do domínio canônico.
- [ ] Planejei foco, teclado, responsividade e movimento reduzido.
- [ ] Testei a interface construída, além de consultar os relatórios do kit.

## 18. Inventário completo dos arquivos

A relação abaixo foi obtida diretamente do ZIP. Cada caminho é relativo à pasta externa `pactum-branding-design-v1.1/`. Os grupos anteriores explicam o papel dos arquivos; este inventário permite localizar cada item sem depender de uma árvore visual.

| Caminho | Função |
|---|---|
| `AGENT.md` | Entrada da raiz; aponta para o arquivo mestre. |
| `MANIFEST.json` | Inventário e hashes dos 92 demais arquivos. |
| `README.md` | Instalação e apresentação da distribuição. |
| `design/branding/ACCESSIBILITY.md` | Semântica, teclado, foco, contraste e alvos. |
| `design/branding/AGENT_RULES.md` | Regras especializadas para o agente de frontend. |
| `design/branding/BRAND.md` | Nome, frases e voz da marca. |
| `design/branding/CHANGELOG.md` | Histórico das versões da entrega. |
| `design/branding/COLORS.md` | Paleta, cores semânticas e contraste. |
| `design/branding/COMPONENTS.md` | Anatomia e estados dos componentes. |
| `design/branding/CONTENT.md` | Conteúdo correto e limites de interpretação do caso. |
| `design/branding/DESIGN.md` | Direção visual e prioridades da interface. |
| `design/branding/IMPLEMENTATION.md` | Integração dos arquivos ao frontend. |
| `design/branding/LOGOS.md` | Uso e integridade das composições de logo. |
| `design/branding/MOTION.md` | Fluidez, presets e redução de movimento. |
| `design/branding/PROMPT_PARA_AGENTE.md` | Prompt detalhado de início da implementação. |
| `design/branding/README.md` | Arquivo mestre de navegação e uso do kit. |
| `design/branding/SCREEN_BLUEPRINTS.md` | Estrutura das telas e adaptação responsiva. |
| `design/branding/SOURCES.md` | Origem das orientações e recursos. |
| `design/branding/TYPOGRAPHY.md` | Famílias, hierarquia e carregamento das fontes. |
| `design/branding/assets/fonts/IBMPlexMono-Regular.woff2` | Fonte local para IDs e referências. |
| `design/branding/assets/fonts/IBMPlexSans-Variable.woff2` | Fonte local para a interface e conteúdo. |
| `design/branding/assets/fonts/OFL-Mono.txt` | Licença da fonte Mono. |
| `design/branding/assets/fonts/OFL-Sans.txt` | Licença da fonte Sans. |
| `design/branding/assets/fonts/fonts.css` | Declarações de carregamento das fontes. |
| `design/branding/assets/fonts/provenance.json` | Origem, versões e hashes dos WOFF2. |
| `design/branding/assets/fonts/source/IBMPlexMono-Regular.ttf` | Arquivo de origem da fonte Mono. |
| `design/branding/assets/fonts/source/IBMPlexSans-Variable.ttf` | Fonte de origem para reconstruir os lockups. |
| `design/branding/assets/logos/manifest.json` | Catálogo estruturado dos 40 SVGs. |
| `design/branding/assets/logos/master/symbol.json` | Geometria mestre vetorizada do símbolo. |
| `design/branding/assets/logos/svg/pactum-horizontal-black.svg` | Símbolo e nome na horizontal — preto. |
| `design/branding/assets/logos/svg/pactum-horizontal-color.svg` | Símbolo e nome na horizontal — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-horizontal-currentcolor.svg` | Símbolo e nome na horizontal — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-horizontal-full-black.svg` | Horizontal com assinatura completa — preto. |
| `design/branding/assets/logos/svg/pactum-horizontal-full-color.svg` | Horizontal com assinatura completa — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-horizontal-full-currentcolor.svg` | Horizontal com assinatura completa — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-horizontal-full-reverse.svg` | Horizontal com assinatura completa — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-horizontal-full-white.svg` | Horizontal com assinatura completa — branco. |
| `design/branding/assets/logos/svg/pactum-horizontal-reverse.svg` | Símbolo e nome na horizontal — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-horizontal-tagline-black.svg` | Horizontal com slogan — preto. |
| `design/branding/assets/logos/svg/pactum-horizontal-tagline-color.svg` | Horizontal com slogan — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-horizontal-tagline-currentcolor.svg` | Horizontal com slogan — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-horizontal-tagline-reverse.svg` | Horizontal com slogan — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-horizontal-tagline-white.svg` | Horizontal com slogan — branco. |
| `design/branding/assets/logos/svg/pactum-horizontal-white.svg` | Símbolo e nome na horizontal — branco. |
| `design/branding/assets/logos/svg/pactum-symbol-black.svg` | Símbolo isolado — preto. |
| `design/branding/assets/logos/svg/pactum-symbol-color.svg` | Símbolo isolado — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-symbol-currentcolor.svg` | Símbolo isolado — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-symbol-reverse.svg` | Símbolo isolado — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-symbol-white.svg` | Símbolo isolado — branco. |
| `design/branding/assets/logos/svg/pactum-vertical-black.svg` | Símbolo e nome na vertical — preto. |
| `design/branding/assets/logos/svg/pactum-vertical-color.svg` | Símbolo e nome na vertical — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-vertical-currentcolor.svg` | Símbolo e nome na vertical — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-vertical-full-black.svg` | Vertical com assinatura completa — preto. |
| `design/branding/assets/logos/svg/pactum-vertical-full-color.svg` | Vertical com assinatura completa — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-vertical-full-currentcolor.svg` | Vertical com assinatura completa — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-vertical-full-reverse.svg` | Vertical com assinatura completa — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-vertical-full-white.svg` | Vertical com assinatura completa — branco. |
| `design/branding/assets/logos/svg/pactum-vertical-reverse.svg` | Símbolo e nome na vertical — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-vertical-tagline-black.svg` | Vertical com slogan — preto. |
| `design/branding/assets/logos/svg/pactum-vertical-tagline-color.svg` | Vertical com slogan — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-vertical-tagline-currentcolor.svg` | Vertical com slogan — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-vertical-tagline-reverse.svg` | Vertical com slogan — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-vertical-tagline-white.svg` | Vertical com slogan — branco. |
| `design/branding/assets/logos/svg/pactum-vertical-white.svg` | Símbolo e nome na vertical — branco. |
| `design/branding/assets/logos/svg/pactum-wordmark-black.svg` | Nome isolado — preto. |
| `design/branding/assets/logos/svg/pactum-wordmark-color.svg` | Nome isolado — cores para fundo claro. |
| `design/branding/assets/logos/svg/pactum-wordmark-currentcolor.svg` | Nome isolado — cor herdada em uso inline/máscara. |
| `design/branding/assets/logos/svg/pactum-wordmark-reverse.svg` | Nome isolado — cores para fundo escuro. |
| `design/branding/assets/logos/svg/pactum-wordmark-white.svg` | Nome isolado — branco. |
| `design/branding/examples/PactumLogo.tsx` | Exemplo React para logo externa. |
| `design/branding/examples/PactumMark.tsx` | Exemplo React com símbolo inline. |
| `design/branding/examples/motion.mjs` | Helper de transição sem biblioteca obrigatória. |
| `design/branding/examples/ui-fixture.json` | Conteúdo sintético exclusivo de demonstração visual. |
| `design/branding/preview.html` | Galeria navegável local de logos e padrões. |
| `design/branding/qa/VERIFICATION.md` | Resumo das verificações e limitações. |
| `design/branding/qa/browser-report.json` | Resultados de renderização e interação na galeria. |
| `design/branding/qa/contrast-report.json` | Cálculos dos pares de contraste. |
| `design/branding/qa/preview-1440.png` | Captura da galeria em desktop. |
| `design/branding/qa/preview-360.png` | Captura da galeria em celular. |
| `design/branding/qa/structure-v1.1-report.json` | Conferência da reorganização da versão 1.1. |
| `design/branding/references/identidade-aprovada-v1.md` | Registro da identidade escolhida. |
| `design/branding/references/logo-aprovado.png` | Prancha do símbolo aprovado. |
| `design/branding/references/variacoes-cor-aprovadas.png` | Prancha das composições coloridas. |
| `design/branding/references/variacoes-neutras-aprovadas.png` | Prancha das composições neutras. |
| `design/branding/scripts/build_tokens.py` | Regenera CSS a partir dos tokens. |
| `design/branding/scripts/rebuild_logos.py` | Reconstrói as composições SVG. |
| `design/branding/scripts/refresh_manifest.py` | Atualiza hashes após alterações intencionais. |
| `design/branding/scripts/requirements-build.txt` | Dependências da reconstrução de logos. |
| `design/branding/scripts/verify_package.py` | Verifica integridade e recursos do kit. |
| `design/branding/styles/pactum.css` | Estilos de referência da interface. |
| `design/branding/styles/tailwind-v4.theme.css` | Mapeamento opcional para Tailwind. |
| `design/branding/tokens/pactum.tokens.css` | Variáveis CSS de consumo. |
| `design/branding/tokens/pactum.tokens.json` | Valores estruturados de design. |
