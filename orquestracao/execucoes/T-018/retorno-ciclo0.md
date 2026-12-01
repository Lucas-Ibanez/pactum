# T-018 — retorno do orquestrador sobre o ciclo 0

Candidato: run `T-018-7ba44c8b-f2a8-4d31-9fd2-00cd6056c263` aplicado na branch `tarefa/T-018`.

- **Portão completo** (`BOOT-completo` do ciclo 0): integridade, skills, agentes, tokens, dados, typecheck, lint, Vitest 68/68, varredura, vite, orçamento e marca passam. No e2e, **69 aprovados e 9 falhas**, todas pela mesma causa: no passo E00 (oito documentos na lista), a página rola. `scrollHeight` do documento = **1630 px** em 1280×720, 1440×900 e 1920×1080 (deveria ser igual a `innerHeight`). Falham: o teste de ausência de rolagem do `evidencias.spec.ts`, a jornada inteira e o axe/rolagem do `jornada.spec.ts`, nos três viewports. Os demais passos não rolam.
- A lista "Evidências deste passo" cresce com os oito itens e empurra a coluna da direita, em vez de rolar dentro de uma região rotulada, como a API-EVIDENCIAS e a API-JORNADA pedem.
- **JS inicial** subiu de 110.477 para 161.704 bytes gzip (meta de 200 KB, alarme em 300 KB): o renderizador de Markdown (react-markdown e remark-gfm) entrou no carregamento inicial pelo import estático em `VisorDocumento.tsx`, embora só seja necessário ao abrir um documento.

Correção pedida:

1. **Rolagem contida:** em nenhum passo o documento pode rolar nos três tamanhos. A coluna da direita (guia, acontecimento, cartões e evidências) precisa ter altura limitada ao espaço útil da janela, e a lista "Evidências deste passo" vira uma região rotulada (`aria-label` ou `aria-labelledby` "Evidências deste passo") com rolagem interna (`overflow-y: auto`, `min-height: 0` no item flexível ou grid que a contém, e foco visível sem corte) quando não couber. Se ainda faltar espaço, a coluna da direita inteira pode ter rolagem contida e rotulada, desde que o documento não role. Confira que o último botão da lista fica alcançável rolando só a região.
2. **Carregamento sob demanda do renderizador:** importe `DocumentoMarkdown` no visor com `React.lazy` e `Suspense` (o estado de carregamento já existente serve de fallback), para que react-markdown e remark-gfm saiam do carregamento inicial. O diálogo do D01 continua funcionando como está.

Nada mais muda.
