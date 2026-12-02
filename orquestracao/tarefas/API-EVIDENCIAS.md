# Contrato v2.3 — visor de evidências (T-016 dados, T-017 e2e, T-018 interface)

Decisão do orquestrador em 01/12/2026, aprovada pelo Lucas. Complementa a [API-JORNADA](API-JORNADA.md) (v2 com os complementos v2.1 e v2.2), que continua valendo integralmente. Implementa o "ver evidência" do roteiro §4.2.

Fontes: docs/roteiro-v2.md §4.1 e §4.2 ("as evidências aparecem em contexto, com detalhes sob demanda; o leitor não precisa abrir 22 arquivos"); docs/stack-v2.md §6.3 (visibilidade) e §8.5 (documentos); dados/canonico/documentos_manifesto.json, eventos.json (campo `documents` de cada evento) e documentos/*.md; design/branding (COMPONENTS: Evidência, Diálogo; CONTENT: Ausência e falha; ACCESSIBILITY).

## Parte A — documentos gerados (T-016, domínio)

- `ferramentas/compilar_dados.ts` passa a gerar, para cada documento do manifesto, `src/gerado/documentos/<ID>.ts` com o conteúdo do arquivo `dados/canonico/documentos/<ID>.md` **intacto**, como `export default "<conteúdo>";`, mais um comentário de cabeçalho de arquivo gerado. Nada é acrescentado ao texto (o D01 continua tendo também o módulo atual `src/gerado/documento-abertura.ts`, inalterado).
- Gera também `src/gerado/documentos/index.ts`, que exporta `carregarDocumento`: um objeto com uma chave por ID do manifesto, em ordem crescente de texto, cada uma com `() => import('./<ID>')`, tipado como `Readonly<Record<string, () => Promise<{ default: string }>>>`.
- Antes de gravar, confere que o SHA-256 de cada `.md` é igual ao do manifesto e falha se não for. No modo `--verificar`, acusa arquivo gerado ausente, divergente ou sobrando em `src/gerado/documentos/`.
- Nenhum outro arquivo gerado muda, salvo o registro das saídas novas no manifesto de build, se o compilador já registrar saídas.
- Quem grava os arquivos em `src/gerado/` é o orquestrador, rodando o compilador revisado (comando determinístico), com revisão da baseline de proteção.

## Parte B — visor na jornada (T-017 e2e, T-018 interface)

### Evidências do passo

- Nas etapas 2 a 6, uma `section` com nome acessível "Evidências deste passo" e uma lista com os documentos do evento atual, na ordem do campo `documents` do `eventos.json`, filtrados pelos que constam em `available_documents` da projeção do evento (`projecaoDoCursor`). Em E00, são oito; nos demais eventos, um.
- Cada item mostra a referência e o título do manifesto (sem reescrever o título) e "Disponível desde <instante>", no formato de instante do contrato v1. O item é um botão com o nome acessível "Abrir <ID> — <título>".
- Nas etapas 1 e 7 não há essa lista (a etapa 1 mantém "Ler o acordo" para o D01).
- Sem rolagem do documento nos três tamanhos: se a lista não couber, ela rola dentro de uma região rotulada "Evidências deste passo".

### Visor

- Diálogo modal (Base UI Dialog, como o do D01), com título `<ID> — <título>`.
- Cabeçalho com: "Emissor: <emissor do manifesto>", "Disponível desde: <instante>", "Versão do cenário: <versão> · <12 primeiros caracteres do SHA-256 do manifesto>" e o selo visível "Documento sintético".
- Corpo: o texto do documento carregado sob demanda por `carregarDocumento[<ID>]()`, renderizado com `react-markdown` e `remark-gfm` com as mesmas regras do D01 (`skipHtml`, nenhuma URL, links como texto, sem imagens, títulos rebaixados para `h3`, tabelas em região rolável rotulada). Os documentos são curtos e de um só trecho: o visor mostra o documento inteiro, e o D07 já é o próprio registro UM-01.
- Estados: enquanto carrega, `role="status"` com "Carregando o documento…"; se o carregamento falhar, `role="alert"` com "Não foi possível carregar o documento. Feche e tente novamente." O estado do caso não muda por causa do visor.
- Botão "Fechar documento"; Escape fecha; o foco volta ao botão que abriu. Qualquer troca de passo (botão, teclado, histórico ou progresso) fecha o visor, que só reabre com novo clique.
- Com o visor aberto, as teclas da jornada não navegam (mesma exclusão do diálogo do D01).

### Vazamento e integridade

- Nenhum documento fora de `available_documents` do passo atual aparece na lista, no visor, em atributos ou na região viva. Os módulos de documentos futuros existem no bundle (limite declarado na stack §6.3), mas nunca são carregados nem referenciados na interface antes do seu passo.
- O texto exibido é o do `.md` canônico, sem cortes nem acréscimos.

### Acessibilidade e visual

- Botões com alvo de 44 px e foco visível; diálogo com título acessível, foco contido, Escape e retorno ao acionador; axe sem violação séria ou crítica com o visor aberto.
- Tokens do kit; o selo "Documento sintético" com texto e ícone, nunca só cor; nada de animação contínua; `prefers-reduced-motion` respeitado.

## Complemento — etapa "A conta" (ECONOMIA-02)

Com a etapa nova da [Parte B da API-ECONOMIA](API-ECONOMIA.md), a seção "Evidências deste passo" também aparece na etapa 7 ("A conta"), com um só item, o D18, e o mesmo botão, texto e visor. As etapas 1 e 8 (Início e Conclusão) continuam sem a lista.
