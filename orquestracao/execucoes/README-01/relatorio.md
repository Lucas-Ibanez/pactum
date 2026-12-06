# README-01 — apresentação bilíngue da construção com IA

## Entrega documental

- README.md em inglês, padrão da raiz, e README.pt-BR.md completo, com navegação recíproca.
- Apresentação breve do MVP antes da descrição do processo; IA na construção separada do runtime estático.
- Contribuições de ChatGPT, Claude, Gemini e Codex ligadas às fontes locais, sem confundir ferramenta, fornecedor e assinatura.
- Nove papéis, quatro predefinições de cotas e fase Codex ARQ-07; disponibilidade da predefinição 3 não é apresentada como execução concluída.
- Três diagramas Mermaid por idioma: cadeia agêntica, contexto com Graphify e arquitetura do produto.
- Logo oficial Pactum existente com variantes clara/escura; badges de ferramentas, símbolo ChatGPT e emojis sem novos assets ou dependências de runtime.
- Técnicas de contexto: grafo antes da leitura, seções relevantes, repasses compactos, memória versionada, skills por papel, modelos/esforço por tarefa e iterações limitadas.
- Benchmark GRAPHIFY-01 apresentado como estimativa histórica de contexto do snapshot indexado, sem alegar economia financeira ou redução medida de tokens no projeto inteiro.
- Evidências históricas verdes delimitadas aos candidatos correspondentes; timeout/dispensa de suítes posteriores e ausência de deploy remoto certificado permanecem explícitos.

## Fontes e conferência

Consultados decisões ARQ-01–07/GRAPHIFY-01/SKILL-01, registro de IA, perfis Claude/Codex, stack consolidada, referências do pacote, guia da analista e relatório RF-03. Não foram alterados fontes do aplicativo, dados, modelos, configurações, marca canônica ou dependências.

conferencia.json registra hashes dos dois documentos, 54 links locais por idioma, cinco âncoras explícitas, nove seções H2, três H3, nove tabelas e três blocos Mermaid em cada versão. Conferência estática, não renderização do Markdown ou certificação do parser Mermaid. SVGs dos badges Claude/Gemini e links dos badges ChatGPT/Codex responderam HTTP 200. O ícone openai não era incorporado pelo serviço de badges: os badges OpenAI usam texto e o símbolo ChatGPT vem do SVG Wikimedia verificado, também HTTP 200. Logos/badges são externos somente na leitura documental; nenhum entra no dist ou muda a CSP do produto.

Referências visuais: Shields.io; símbolo ChatGPT em https://commons.wikimedia.org/wiki/File:ChatGPT_logo.svg, identificado como marca do fornecedor. Links de ferramentas levam aos sites dos respectivos fornecedores; não há alegação de endosso.

Graphify query foi tentado antes da exploração e bloqueado pelo Controle de Aplicativo do Windows. Nenhum contorno; inspeção direta das fontes localizadas. Nenhum teste, portão, build, Playwright ou nova auditoria de dependências executado nesta tarefa documental.

## Revisão e fechamento

Revisão documental somente leitura concluída pelo guardiao_qa (gpt-6-luna configurado; modelo servido não observado): sem inconsistências factuais concretas ou bloqueios aparentes. Conferiu as predefinições, papéis, modelos configurados, limite do benchmark Graphify, separação construção/runtime, estado histórico de C1 e paridade EN/PT. Não executou testes, build, portão ou renderização de Mermaid. Integração na main, push e deploy não são implícitos nesta entrega; commit local na branch documental.

## Correção Mermaid e skills

A captura enviada pelo Lucas demonstrou erro do parser no identificador de classe graph (token GRAPH). Renomeadas definição e aplicação para contextGraph nos dois diagramas de contexto; estrutura dos fluxos preservada. Acrescentada seção bilíngue de skills com definição, 15 skills do projeto/7 externas conforme manifesto, exemplos por frente, diferenças de carregamento Claude/agy/Codex, leitura pertinente ao contexto, hashes/adaptações e limites de permissão. Adicionado acesso Skills à navegação. Fontes: orquestracao/skills.json, perfis e preparação SKILL-01. Conferência estática em conferencia-ajuste-skills.json; não houve renderização Mermaid nem execução de suítes/build. Graphify query novamente bloqueado pelo Windows, sem contorno. Commit direto na main por pedido expresso.
