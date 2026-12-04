# RF-00 — mapa e preparação do refino

03/12/2026 · Origem Codex · diagnóstico e planejamento, sem implementação.

MVP: `main`, base `6958af5` (árvore limpa no início). Landing: `main`, base `d26420ae9d2eb493c71dca5b52af6522ab1fcfa1` (árvore limpa na leitura). A landing foi consultada somente como referência. Não foram alterados código, dependências, configurações, perfis ou skills de nenhum dos dois projetos.

O pedido atual do Lucas confirma o P0 demonstrado e aprovado, com deploy e submissão pendentes. Registros antigos que ainda dizem `nao_implementada` descrevem seus candidatos históricos; não foram reescritos nem usados para reabrir domínio ou aceitação.

## 1. Onde trabalhar no MVP

| Área | Entrada / responsabilidade | Regra para o refino |
|---|---|---|
| Montagem | `src/App.tsx`, `src/telas/Jornada.tsx` | Shell, composição e distribuição das regiões; preservar comportamento e conteúdo |
| Navegação | `src/telas/useJornada.ts`, `src/replay/navegacao.ts` | URL, histórico, atalhos, evento e disponibilidade; não alterar no plano inicial. Replay é proibido; o hook é sensível e exige item explícito |
| Progresso e ações | `src/ui/ProgressoJornada.tsx`, `src/ui/ControlesHistoria.tsx`, `src/ui/Cabecalho.tsx` | Orientação, seleção, posição do cenário e ação principal |
| Guia | `src/ui/GuiaAnalista.tsx`, `src/ui/posesAnalista.ts` | Hierarquia e espaço da fala; manter íntegra a fala e a pose específica de cada passo |
| Assuntos | `src/ui/CartoesAssunto.tsx` | Representação de água, aporte, garantia e transição recebidos da projeção; não recalcular estados |
| Evidências | `src/ui/EvidenciasPasso.tsx`, `src/ui/VisorDocumento.tsx`, `src/ui/DocumentoMarkdown.tsx` | Acesso, metadados, leitura e documento sob demanda; manter títulos, texto, fontes e limites de disponibilidade |
| Acordo | `src/ui/CartaoAcordo.tsx`, `src/ui/DocumentoAbertura.tsx` | Leitura inicial e diálogo D01; preservar teclado, Escape e retorno de foco |
| Economia | `src/ui/ContaProprietario.tsx`, `src/ui/SensibilidadesDialogo.tsx` | Hierarquia da hipótese, comparação, premissas, sensibilidades e D18; consumir resultado pronto de `economiaDoCaso()` |
| Cena | `src/cena/Palco.tsx`, `CampusIsometrico.tsx`, `primitivas.ts` | Campus esquemático, estático, destaque do passo e legenda; preservar desenho/fatos, sem loops |
| Estilos | `src/estilos/app.css` | Grade, densidade, tipografia aplicada, superfícies, foco e movimento; um responsável por rodada |
| Textos | `src/textos/pt-BR.ts` | Catálogo existente; primeira sequência proposta sem reescrever rótulos. Mudança de rótulo exige aprovação específica |
| Primitivos auxiliares | `src/ui/formatos.ts`, `src/ui/useRegiaoRolavel.ts` | Reaproveitar formatação e detecção de rolagem. O hook é sensível; não alterá-lo no plano inicial |
| Motor / fontes | `src/dominio/`, `src/replay/`, `src/gerado/`, `dados/` | Somente leitura; ficam fora de todo lote desta proposta |
| Identidade | `design/branding/`, `design/personagens/analista/`, `src/estilos/tokens.css`, `public/` | Consumir ativos e tokens existentes; nenhuma edição ou regeneração |
| Oráculo e regressão | `testes/`, `e2e/` | Oráculo intocado; e2e só pelo guardião no arquivo atribuído e pela mudança deliberada do lote |
| Pipeline e infraestrutura | `ferramentas/`, `.github/`, configurações e manifests da raiz | Somente leitura; executar os comandos homologados, preservar versões, guardas e baseline |
| Proveniência e histórico | `orquestracao/insumos.json`, `dados/canonico/`, `docs/`, pacotes recebidos | Cenário ativo é a pasta 02 resolvida pelo manifesto; não reconstruir insumos nem transformar exemplos históricos em runtime |

Fluxo observado: pacote gerado → domínio/replay → `useJornada` → `Jornada` → componentes. A economia já é calculada pelo domínio. O refino atua na representação desse resultado, sem criar cálculos ou novas fontes.

A jornada tem **19 passos**: Início, 16 eventos (E00–E14, incluindo E13B), A conta e Conclusão. O progresso tem **oito etapas**, das quais cinco são capítulos de eventos. Não confundir passos, capítulos e etapas ao refinar a orientação.

## 2. Contratos que explicam a interface atual

Ler `orquestracao/tarefas/API-JORNADA.md`, `API-EVIDENCIAS.md`, `API-ECONOMIA.md` e `API-CENA.md` conforme a área do lote, junto das decisões JORNADA-01, RETRATO-01, EVIDENCIAS-01, ECONOMIA-02, ACABAMENTO-01, ACEITACAO-01 e FICHA-01 em `orquestracao/decisoes.md`.

O kit e as skills antigas contêm referências a celular, navegação com cinco destinos, pinos interativos e fases futuras do bootstrap. Para esta fase prevalecem ARQ-07 e os contratos/decisões posteriores: jornada guiada em computador, três resoluções, oito etapas, cena não interativa e apresentação existente. Não implementar aqueles itens históricos como se fossem requisitos pendentes.

| e2e | O que protege e afeta o desenho |
|---|---|
| `e2e/aceitacao.spec.ts` | As 12 aceitações; fatos, distinções e fronteiras temporais. Nenhuma conferência pode ser enfraquecida |
| `e2e/jornada.spec.ts` | Percurso pelos 19 passos, falas, poses, URL/teclado/histórico, ordem DOM/visual, duas colunas, ausência de rolagem do documento, regiões roláveis, Ficha técnica inteira sem rolar |
| `e2e/evidencias.spec.ts` | Disponibilidade e abertura dos documentos, visor, metadados, teclado/foco e movimento reduzido |
| `e2e/economia.spec.ts` | Hipóteses e números da conta, sensibilidades, evidência e legibilidade/acesso |
| `e2e/bootstrap.spec.ts` | Identidade local, carregamento, diálogo inicial, foco e redução de movimento |

O teste de ordem em `jornada.spec.ts` protege cabeçalho → progresso → título → palco → guia → acontecimento → assuntos → controles. Ganhar espaço alterando proporções é a primeira alternativa a avaliar. Mover a cena, trocar a ordem ou adotar uma página longa não entra silenciosamente no refino.

## 3. O que a landing oferece

Repositório consultado: `pactum.ai`, sem alterações. A landing é a porta de entrada pública em 2035; o replay é deste MVP. O `/demo` da landing continua uma reserva no código consultado; integrar rotas/publicação é outra tarefa.

| Área da landing | Fontes consultadas / função | Aplicação ao MVP |
|---|---|---|
| Direção | `design/DNA.md`, `AGENTS.md`, `README.md` | Swiss Tech sóbrio: precisão de alinhamentos, respiro, hierarquia e contraste entre marca e leitura |
| Montagem | `src/app/App.tsx`, `src/landing/PaginaLanding.tsx`, `Cabecalho.tsx`, `secoes/` | Uma unidade clara de narrativa por contexto; no MVP a unidade é a área do passo |
| Estrutura | `src/landing/ui/estrutura.tsx` | Container, seção e moldura com papéis consistentes; aplicar aos componentes existentes, sem copiar nova família |
| Aprofundamento | `src/landing/ui/Detalhes.tsx`, `src/styles/compacto.css` | Resumo com conteúdo de apoio identificável; no MVP aproveitar regiões e diálogos existentes. Novas expansões só mediante lote aprovado |
| Ritmo | `src/landing/ui/ritmo.tsx`, `src/styles/fluidez.css`, `landing.css` | Continuidade por alinhamento e superfície; traduzir para a mudança manual de passo |
| Movimento | `src/landing/ui/movimento.tsx`, `animacoes/SistemaCenas.tsx` | Aproveitar a atenção à redução de movimento; usar CSS/WAAPI e tokens do MVP |
| Conteúdo | `src/textos/`, `src/idioma/` | Centralização de texto é comum aos dois; MVP mantém o catálogo PT-BR atual |
| Estudo e reportagem | `src/negocio/`, `src/reportagem/` | Referência de leitura, tabelas e ressalvas próximas. Não importar hipóteses ou fatos desses materiais para o replay |

O DNA da landing registra implementação e revisão técnica visual, com aprovação visual final do Lucas ainda pendente. Ela é referência solicitada nesta sessão; sua direção não equivale a aprovação automática da direção do MVP.

### Transferir, adaptar e evitar

- **Transferir:** alinhamentos fortes, hierarquia reconhecível, neutros predominantes, íris reservado a ação/seleção, uma ação principal, informação decisiva antes do aprofundamento e ressalvas junto dos números.
- **Adaptar:** composição editorial ampla para área operacional limitada; respiro distribuído conforme a tarefa; agrupamentos e divisórias em vez de sucessivos cartões iguais; continuidade na mudança de evento com estado final imediato.
- **Evitar nesta jornada:** hero de marketing em cada etapa, cabeçalho expansível, CSS literal da landing, Motion/React Router, animação por viewport, paralaxe, carrosséis, loops do campus, flutuação da analista e interpolação numérica. A cena conceitual da landing não prova nenhum fato do replay.

### Diferenças técnicas verificadas nos manifests

| Tema | Landing | MVP |
|---|---|---|
| Node | 24 | 26.13.1 pelo lançador local |
| Base | React 19.3.1, TypeScript, Vite 8.4.0 | Mesma base; versões do manifesto/lock do MVP prevalecem |
| Navegação | React Router 8.5.3 | Hook/replay e query string existentes |
| Movimento | `motion` 14.14.0 | CSS e Web Animations API, sem nova dependência |
| UI | Primitivos próprios da landing | Base UI 1.9.0 e Lucide 1.84.0 já instalados |
| Conteúdo | EN/PT com contexto de idioma | PT-BR, falas e fatos fixos |
| Evidência visual | Captura por seção em 1440/390 | Captura por passo em 1280/1440/1920, dois modos |
| Verificação | `check` e e2e da landing | C1 completo pelo lançador do MVP |

## 4. Skills e agentes já prontos

As quatro skills já foram importadas/adaptadas na preparação ARQ-07, da landing `d26420a`. Não é preciso reinstalar, copiar perfis nem sincronizar arquivos protegidos.

| Landing | MVP | Uso |
|---|---|---|
| `pactum-brand` | `pactum-brand` | Marca em toda proposta visual; kit do MVP prevalece |
| `landing-section` | `etapa-jornada` | Unidade de trabalho passa de seção para área/componente de um lote aprovado |
| `motion-system` | `motion-system` | Mesma intenção de fluidez, com tokens, tempos e restrições do MVP |
| `visual-review` | `visual-review` | Evidência por passo, três resoluções e dois modos |
| `style_analyst` | `analista_ux` | Diagnóstico, princípios, problemas e lotes em `direcao.md` |
| `section_builder` | `construtor_ui` | Implementação de uma área, com arquivos exatos e disjuntos |
| `visual_reviewer` | `revisor_visual` | Comparação antes/depois, somente leitura do código |
| `qa_guardian` | `guardiao_qa` | Escopo, C1, marca, acessibilidade e disponibilidade |
| — | `guardiao_e2e` | Mantém testes coerentes com a mudança deliberada; preserva as aceitações |

Complementos do MVP: `interface-pactum`, `marca-pactum`, `acessibilidade-e2e`, `vazamento-temporal` e `registro-ia`. O `ADAPTACAO-PACTUM.md` prevalece nas skills externas de referência. A referência ao bootstrap nas skills antigas não reabre o P0; os viewports da fase são os de ARQ-07.

Perfis conferidos em `.codex/agents/`: analista/revisor visual `gpt-6.1-terra` high, construtor/guardião e2e `gpt-6.1-sol` medium e QA `gpt-6-luna` high. São **modelos configurados**; a sessão não expõe um comprovante `/status` do modelo servido. Não se presume custo ou consumo por leitura desses perfis.

Na RF-00 foram chamados `analista_ux`, `revisor_visual` e `guardiao_qa`; o construtor e o guardião e2e ficam para lotes aprovados. A sessão principal responde por mapa, estado, integração e registro. Nenhum agente executa agy ou Claude Code nesta fase.

## 5. Diagnóstico e evidências

Base de capturas do MVP: `6958af5`. Build executado com código 0: `BOOT-build-0ad40f41-30a6-4a81-989f-ad08218e1db1`; JS inicial medido pelo pipeline: 116.982 bytes gzip. A porta 4173 estava ocupada; o preview do MVP foi aberto em 4174 sem encerrar o processo existente.

- `.cache/capturas/RF-00-diagnostico/indice.json`: 114 registros, 19 passos × 3 resoluções × 2 modos.
- 228 PNG: área visível e página inteira por registro. Captura concluída sem interrupção.
- Os diálogos não são abertos pelo capturador da jornada. Antes do lote de visor/acordo/sensibilidades, fazer capturas específicas; não inferir acabamento deles apenas pelas capturas de passos.
- Referência visual da landing: `.cache/capturas/RF-00-landing-pt-BR/`, 40 PNG (página + nove seções, 1440/390, com e sem redução). O revisor inspecionou abertura, Como funciona, Preço e Limites. O preview já estava ativo e não foi reconstruído: as imagens documentam a versão servida, sem garantia de equivalência ao HEAD consultado. O cabeçalho flutuante sobrepõe parte de algumas capturas de seção.
- Diagnóstico visual e lotes propostos: [direcao.md](direcao.md). Proposta sujeita à aprovação do Lucas.
- C1 código 0: `BOOT-completo-61c99635-90d6-406f-bf79-a48ee158dee6`, sobre as fontes inalteradas de `6958af5`; 79/79 Vitest, 144/144 e2e e 52/52 guardas. Resultado e limites da verificação: [verificacao-RF-00.md](verificacao-RF-00.md) e [estado.md](estado.md).

Problema estrutural observado em E00 a 1280×720: a cena ocupa 55% da grade enquanto guia, acontecimento e evidências comprimem os assuntos em uma faixa. A linha Ficha técnica permanece visível, mas os dados do cartão exigem rolagem interna imediata. Na conta, o campus recebe espaço semelhante enquanto a tabela e as premissas disputam a coluna estreita. Esses são problemas de distribuição e hierarquia, sem necessidade de alterar o motor.

## 6. Como iniciar a implementação depois da aprovação

1. Lucas aprova a direção e o primeiro lote descritos em `direcao.md`; eventual mudança de rótulo fica explícita. Até lá, nenhum código.
2. A partir da `main` atualizada e limpa, abrir a branch do lote e sua ficha pelo `lotes/MODELO.md`. Se esta preparação ainda estiver sem commit, Lucas decide como registrá-la antes de abrir a branch; não levar alterações soltas inadvertidamente para o lote.
3. Fixar arquivos exatos por agente e seletores CSS por área. Um único dono de `app.css` por rodada; não delegar o mesmo arquivo em paralelo.
4. Capturar o antes afetado; executar o construtor. Chamar guardião e2e apenas se houver mudança deliberada prevista no lote. Sem alterar `aceitacao.spec.ts` nesta proposta.
5. Integrar e rodar portão rápido; QA e revisão visual conferem o mesmo candidato, com o C1 completo. No máximo duas rodadas de correção.
6. Entregar ao Lucas diff, evidência C1, capturas antes/depois, ficha e pendências. Commit somente a pedido; merge, push, deploy e submissão ficam com Lucas.

Não há instalação, migração de stack ou preparação adicional de agentes pendente para começar o primeiro lote. Resta aprovar o resultado concreto do diagnóstico e o escopo do lote.
