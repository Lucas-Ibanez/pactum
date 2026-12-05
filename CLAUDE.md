@AGENTS.md

## graphify

Este projeto tem um grafo de conhecimento em graphify-out/, com os nós centrais, os grupos (comunidades) e as relações entre arquivos.

Regras:
- Quando graphify-out/graph.json existir, rode `graphify query "<pergunta>"` antes do primeiro grep, busca ou leitura de arquivo-fonte numa pergunta sobre o código, e inclua esta regra em todo prompt de subagente que explore código. Leia arquivos brutos só nas linhas que o grafo ou uma leitura anterior já localizou. Use `graphify path "<A>" "<B>"` para relações e `graphify explain "<conceito>"` para um conceito específico. Quando a resposta estiver sob um título de Markdown, `graphify section "<título>"` imprime o texto da seção, sem abrir o .md. Esses comandos devolvem um subgrafo recortado, em geral bem menor que o GRAPH_REPORT.md ou a saída bruta do grep.
- Se graphify-out/wiki/index.md existir, use-o para navegação ampla em vez de percorrer o código-fonte.
- Leia graphify-out/GRAPH_REPORT.md só para revisão ampla da arquitetura ou quando query/path/explain não trouxerem contexto suficiente.
- Depois de alterar código, rode `graphify update .` para manter o grafo atual (só AST, sem custo de API).
- Um graphify-out/graph.json versionado é reescrito inteiro a cada geração, então um diff grande nele é esperado. Não o aponte como ruído nem sugira pular a regeneração do grafo ou seus hooks.
