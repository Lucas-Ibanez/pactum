<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/branding/assets/logos/svg/pactum-horizontal-reverse.svg">
  <source media="(prefers-color-scheme: light)" srcset="design/branding/assets/logos/svg/pactum-horizontal-color.svg">
  <img src="design/branding/assets/logos/svg/pactum-horizontal-color.svg" alt="Pactum" width="280">
</picture>

# Pactum Campus

**Compromissos em operação.**

Um MVP funcional para acompanhar compromissos por evidências, acontecimentos e tempo.<br>
Construído para o case Norte Compass, com um processo documentado entre Claude, ChatGPT, Gemini e Codex.

[English](README.md) · [**Português brasileiro**](README.pt-BR.md)

### 🌐 [Acesse o MVP publicado](https://pactum-three.vercel.app/)

<a href="https://claude.com/"><img src="https://img.shields.io/badge/Claude-D97757?style=for-the-badge&amp;logo=claude&amp;logoColor=white" alt="Claude — Anthropic"></a>
<a href="https://chatgpt.com/"><img src="https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg" alt="ChatGPT symbol — OpenAI" width="28" height="28"> <img src="https://img.shields.io/badge/ChatGPT-0B8067?style=for-the-badge" alt="ChatGPT — OpenAI"></a>
<a href="https://gemini.google.com/"><img src="https://img.shields.io/badge/Gemini-8E75B2?style=for-the-badge&amp;logo=googlegemini&amp;logoColor=white" alt="Gemini — Google"></a>
<a href="https://openai.com/codex/"><img src="https://img.shields.io/badge/Codex-171522?style=for-the-badge" alt="Codex — OpenAI"></a>

**16 eventos** · **23 documentos** · **8 etapas da jornada** · **EN / PT-BR**

[O MVP](#mvp) · [Contribuições da IA](#ai) · [Arquitetura agêntica](#agents) · [Engenharia de contexto](#context) · [Skills](#skills) · [Executar localmente](#run)

</div>

---

<a id="mvp"></a>

## 🏛️ O MVP

A Pactum explora o acompanhamento de compromissos da infraestrutura de IA. Compromissos de infraestrutura raramente se resumem a um sinal verde. A evidência pode estar incompleta, uma transferência financeira pode ter sido autorizada sem ter sido recebida e uma venda anunciada pode deixar condições de continuidade em aberto.

**A Pactum torna essas diferenças visíveis.** O cenário fictício Campus Horizonte acompanha obrigações de água, aportes financeiros, garantia e continuidade na mudança de proprietário em 2035. Um campus isométrico conecta cada assunto ao seu estado atual e aos documentos de suporte. Laura Narume, analista fictícia, orienta a leitura das evidências.

| Experiência | O que o avaliador pode explorar |
| --- | --- |
| 🧭 Navegação guiada ou livre | Acompanhar a sequência ou selecionar uma etapa/evento; voltar ao guiado retoma a posição salva. |
| 📄 Evidências examináveis | Abrir os documentos disponíveis no instante escolhido, com identificadores, proveniência e conteúdo legível. |
| ⏳ Conhecimento em cada instante | Separar o que se sabe agora do que só fica disponível depois. Evidência ausente continua ausente. |
| 🧮 Resultados determinísticos | Água, dinheiro e prazos vêm de um motor de domínio em TypeScript; a interface consome suas projeções. |
| 🌐 Preferências pessoais | Inglês por padrão, conteúdo completo em PT-BR, aparência clara/escura e navegação por teclado. |

O MVP funciona como aplicação estática. **Não há chamadas de IA ao vivo, autenticação, pagamentos, uploads ou banco remoto.** A IA ajudou a construir o produto; o caso é reproduzido a partir de dados sintéticos versionados. O cenário pode ser examinado no bundle do navegador: a revelação cronológica é uma regra narrativa, não uma barreira de controle de acesso.

<a id="ai"></a>

## 🤖 Como a IA contribuiu

A IA participou de requisitos, discussão técnica, preparação do cenário sintético, implementação, desenho de testes, revisão, refino visual e preparação da entrega. **Lucas manteve a direção de produto, a aprovação de planos e mudanças sensíveis e a decisão de integrar ou publicar.**

| Ferramenta / ecossistema | Contribuição neste repositório | Evidências para consultar |
| --- | --- | --- |
| **ChatGPT · OpenAI** | Propostas iniciais de cenário e arquitetura; comparação de alternativas de engenharia com Claude. Materiais anteriores permanecem separados do cenário adotado. | [Stack consolidada](docs/stack-v2.md), [materiais originais](pacto_mvp_pacote-completo_v3/pacto_mvp_completo_v3/03_originais/) |
| **Claude · Anthropic** | Consolidação da arquitetura; orquestração no Claude Code; implementação, revisão e julgamento por papéis com modelos diferentes. As ilustrações recebidas da Laura foram geradas com Claude, conforme registro do Lucas. | [Decisões](orquestracao/decisoes.md), [perfis nativos](.claude/agents/), [proveniência das ilustrações](design/personagens/analista/README.md) |
| **Gemini · Google** | Tarefas especializadas pelo adaptador `agy`: tipos, oráculos independentes, replay, interface, evidências e análise econômica; também revisão/julgamento quando atribuídos pela predefinição selecionada. | [Execuções](orquestracao/execucoes/), [roteamento](orquestracao/roteamento.json), [registro de IA](processo/registro-ia.md) |
| **Codex · OpenAI** | Setup inicial do repositório e infraestrutura local; depois, refino do frontend com seus próprios agentes especializados, apresentação bilíngue e limpeza para entrega. | [Relatório de setup](orquestracao/relatorios/BOOT-setup.md), [perfis Codex](.codex/agents/), [registros de refino](orquestracao/refino-frontend/) |

ChatGPT e Codex são ferramentas diferentes no mesmo ecossistema OpenAI. Da mesma forma, **provedor do modelo, ferramenta de execução e cota da assinatura foram tratados separadamente**: um modelo Claude roteado pelo `agy` não consumia necessariamente a assinatura do Claude Code.

O [registro de IA](processo/registro-ia.md) documenta o que realmente foi executado, inclusive tentativas que falharam, limites de cota e correções. O [registro de decisões](orquestracao/decisoes.md) explica por que a arquitetura mudou.

<a id="agents"></a>

## 🧩 A arquitetura agêntica

### Direção humana, execução especializada e revisão separada

O fluxo de construção usou contratos explícitos de tarefa, em vez de delegar uma cópia irrestrita do projeto inteiro. Um contrato identifica entradas, arquivos exatos com permissão de escrita, ações proibidas, critérios de aceitação e o candidato a revisar.

```mermaid
flowchart TD
    H["Lucas · direção de produto e aprovações"] --> O["Sessão principal · orquestrador"]
    O --> C["Contrato · escopo, fontes e critérios"]
    C --> B["Batedor · descoberta somente leitura"]
    C --> T["Oráculo independente · comportamento esperado"]
    C --> I["Implementadores · domínio, UI, usabilidade e plataforma"]
    T --> G["Portão determinístico · verificações do candidato"]
    I --> G
    G --> R["Revisor · somente leitura"]
    R --> J["Juiz · evidências por critério"]
    J --> A["Aprovação humana quando exigida"]
    A --> V["Candidato versionado e integração"]
    J -. "Achados dentro dos limites de correção" .-> O
    classDef human fill:#171522,color:#ffffff,stroke:#B8A6FF;
    classDef control fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class H,A human;
    class C,G,R,J control;
```

O diagrama apresenta o caminho de revisão mais completo. Tarefas de baixo risco podem seguir **portão → juiz**; mudanças de risco maior acrescentam revisão e aprovação humana. A preparação final da entrega também registra dispensas expressas de novas execuções de teste pelo responsável humano. O fluxo documenta o processo utilizado, sem afirmar que todo candidato histórico passou por todas as etapas.

<details>
<summary><strong>Os nove papéis do fluxo de construção</strong></summary>

| ID do papel | Responsabilidade | Limite |
| --- | --- | --- |
| `orquestrador` | Planeja, coordena execuções, integra candidatos e registra decisões. | Preserva as decisões reservadas à aprovação humana. |
| `batedor` | Localiza os arquivos relevantes e apresenta achados. | Somente leitura. |
| `dominio` | Implementa regras de domínio e replay no escopo autorizado. | Não reescreve expectativas para adequá-las ao código. |
| `oraculo` | Escreve expectativas/testes independentes a partir dos tipos, cenário e referências. | Não consulta as fórmulas implementadas. |
| `interface` | Implementa telas, componentes e cena do campus. | Consome projeções; não recalcula regras do domínio. |
| `usabilidade` | Verifica jornadas, acessibilidade e comportamento no navegador. | Preserva os critérios de aceitação. |
| `plataforma` | Cuida da infraestrutura autorizada de build, CI e entrega. | Não publica sem autorização. |
| `revisor-claude` | Revisa o candidato exato e suas evidências. | Somente leitura; o ID é histórico. |
| `juiz-gemini` | Julga os critérios e os achados pendentes. | Somente leitura; o ID é histórico. |

O nome do papel não fixa seu provedor. Na predefinição só Claude, por exemplo, `juiz-gemini` é exercido por Claude Opus. A [arquitetura de referência preservada](docs/arquitetura-agentica-v3.md) descreve o desenho inicial; [AGENTS.md](AGENTS.md) e as decisões posteriores definem a configuração aplicável.

</details>

### Quatro predefinições de cotas e uma fase posterior com Codex

As predefinições mudavam **quem executava cada papel e qual cota era consumida**. Escopo de tarefa, expectativas independentes, insumos protegidos e responsabilidades de revisão continuavam explícitos.

| Configuração | Sessão principal | Demais papéis e execução | Uso registrado |
| --- | --- | --- | --- |
| **1 · `gemini`** | Claude Code / Opus | Os oito papéis delegados usam Gemini pelo `agy`: Hydrogen na descoberta, Neon nos demais. | Usada em replay, cena, jornada guiada, visor de evidências e economia. “Todos Gemini” descreve a equipe delegada; a orquestração continua Claude. |
| **2 · `google`** | Claude Code / Opus | Especialistas Gemini, Claude Sonnet em interface/usabilidade e Claude Opus na revisão, pelo `agy` e pela cota Google. | Construção/revisão com provedores diferentes documentada na ARQ-04 e em T-003. |
| **3 · `ambas`** | Claude Code / Opus | A predefinição 2, com o revisor somente leitura como subagente Claude nativo; usa as duas assinaturas. | Definida como alternativa de cotas. Sua disponibilidade está registrada; os registros citados não comprovam uma cadeia de produto concluída na predefinição 3. |
| **4 · `claude`** | Claude Code / Opus | Todos nativos: Haiku na descoberta; Sonnet na implementação/revisão; Opus no julgamento. | Usada em T-030/T-031. Permanece como predefinição registrada do painel Claude. |
| **ARQ-07 · Codex** | Sessão principal Codex | Agentes OpenAI especializados em diagnóstico UX, construção, testes de navegador, revisão visual e QA. | Fase separada de refino do frontend, com perfis e escopo próprios; não é um quinto valor no arquivo de predefinições de cotas. |

**Famílias de modelos nas configurações preservadas:** Claude Opus/Sonnet/Haiku 5.5; Gemini 4 Neon/Hydrogen; perfis Codex `gpt-6.1-sol`, `gpt-6.1-terra` e `gpt-6-luna`. São os identificadores registrados/configurados no projeto, sem prometer disponibilidade atual nos fornecedores ou comprovar o modelo servido em toda sessão. IDs observados são registrados quando a ferramenta os expõe.

Nas predefinições 2/3, o roteamento exige revisor ou juiz de outro provedor. Na predefinição 1, a independência ocorre entre papéis e contextos dentro do Gemini; na 4, entre papéis, contextos e modelos Claude. **Vários agentes não significam automaticamente vários provedores ou raciocínio independente.**

Fontes: [decisões ARQ-01–07](orquestracao/decisoes.md), [predefinição registrada](orquestracao/predefinicao.json), [evidências de troca](orquestracao/execucoes/ARQ-05/predefinicoes/), [registro de IA](processo/registro-ia.md).

### A equipe Codex de frontend

| Agente | Modelo configurado | Atribuição |
| --- | --- | --- |
| `analista_ux` | `gpt-6.1-terra` · high | Diagnostica a jornada e propõe lotes de refino. |
| `construtor_ui` | `gpt-6.1-sol` · medium | Implementa uma área atribuída. |
| `guardiao_e2e` | `gpt-6.1-sol` · medium | Mantém verificações do navegador sem afrouxar as doze aceitações. |
| `revisor_visual` | `gpt-6.1-terra` · high | Compara capturas com a direção aprovada e a marca. |
| `guardiao_qa` | `gpt-6-luna` · high | Revisa escopo, acessibilidade, revelação temporal e evidências de validação. |

A sessão principal coordena até quatro subagentes simultâneos. Implementações paralelas têm arquivos de responsabilidade separados; a integração é serial. Direção e escopos dos lotes são registrados antes da implementação. O [guia da fase](orquestracao/refino-frontend/LEIA-ME.md) e o [relatório RF-03](orquestracao/refino-frontend/verificacao-RF-03.md) mostram uma execução concreta, inclusive os limites dos pareceres independentes finais.

<a id="context"></a>

## 🧠 Engenharia de contexto com Graphify

O projeto usou **Graphify** para consultar um grafo de conhecimento do código antes de abrir arquivos-fonte. A extração local de AST no modo `--code-only` mapeia relações sem enviar o código a uma API de LLM durante a indexação.

```mermaid
flowchart LR
    Q["Pergunta sobre o código"] --> G["Graphify · query, path ou explain"]
    G --> S["Subgrafo recortado · arquivos e relações"]
    S --> L["Ler apenas os trechos relevantes"]
    L --> C["Contexto da tarefa · escopo e evidências exatos"]
    C --> A["Agente especialista"]
    A --> U["Mudanças no código · graphify update ."]
    U -. "Atualizar o grafo local" .-> G
    classDef contextGraph fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class G,S,C contextGraph;
```

| Técnica | Aplicação no projeto |
| --- | --- |
| **Grafo antes da busca ampla** | `query` localiza um conceito; `path` segue dependências; `explain` explica um conceito; `section` recupera uma seção de Markdown quando disponível. |
| **Leitura seletiva de fontes** | Agentes abrem arquivos/seções pertinentes à tarefa, em vez de consumir repetidamente o repositório. |
| **Repasses compactos** | Revisão e julgamento recebem diff, contrato e evidências citadas; perfis nativos pedem saídas estruturadas e concisas. |
| **Memória externa** | Contratos, decisões, snapshots e registro de IA transportam o estado entre sessões. |
| **Skills por papel** | Marca, movimento, acessibilidade e domínio são carregados conforme a atribuição. Skills externas são fixadas, revisadas e adaptadas ao projeto. |
| **Alocação de modelo e esforço** | Descoberta com modelo leve; implementação com especialistas; modelos mais fortes reservados à orquestração/julgamento nas configurações previstas. |
| **Iterações limitadas** | Limites de correção/replanejamento; tarefas pequenas usam a revisão abreviada. Esgotamento de cota é registrado, sem troca silenciosa para API paga. |

**O benchmark registrado do Graphify** na GRAPHIFY-01 estimou aproximadamente **2.458 tokens por consulta recortada contra 108.933 para o contexto do código indexado**: cerca de **44,3× menor**. É uma estimativa de contexto registrada para aquele snapshot, **não uma economia medida de tokens no projeto inteiro, uma nota de qualidade do modelo ou um resultado financeiro**. Markdown ficou fora daquele benchmark de código.

Consultas e atualizações reais durante o refino estão documentadas no [RF-03](orquestracao/refino-frontend/verificacao-RF-03.md). Sessões posteriores de entrega registraram o bloqueio do Graphify pelo Controle de Aplicativo do Windows; usaram inspeção direta e não alegaram atualização do grafo. Consulte [GRAPHIFY-01](orquestracao/decisoes.md) e os [limites da limpeza](orquestracao/execucoes/LIMPEZA-02/relatorio.md).

<a id="skills"></a>

## 🧰 Skills como conhecimento reutilizável dos agentes

Cada agente combina **um papel, um contrato de tarefa e as skills pertinentes à atribuição**. Uma skill é um procedimento versionado em `SKILL.md`: explica quais referências consultar, como conduzir o trabalho e o que verificar. Assim, o conhecimento do projeto pode ser reutilizado entre tarefas e predefinições de modelos.

O [manifesto de skills](orquestracao/skills.json) registra **15 skills do projeto**, incluindo quatro adaptadas do repositório da landing Pactum, e **sete skills externas aprovadas**. Exemplos de como esse conhecimento é atribuído:

| Agente / frente de trabalho | Exemplos de skills | Contribuição |
| --- | --- | --- |
| Implementação do domínio | `regras-do-dominio`, `vazamento-temporal` | Unidades, contratos do domínio e disponibilidade de evidências em cada evento. |
| Oráculo independente | `oraculo-independente`, `regras-do-dominio` | Expectativas derivadas do cenário, sem consultar as fórmulas implementadas. |
| Interface e refino do frontend | `interface-pactum`, `marca-pactum`, `etapa-jornada`, `motion-system` | Convenções de componentes, identidade oficial, lotes delimitados e redução de movimento. |
| Usabilidade e revisão visual | `acessibilidade-e2e`, `visual-review` | Verificações de teclado/foco, orientação de acessibilidade e comparação estruturada de capturas. |
| Revisão e julgamento | `veredito` | Achados ligados aos critérios, ao candidato exato e às evidências de suporte. |
| Plataforma e entrega | `seguranca-e-deploy` | Builds reproduzíveis, limites entre configuração pública/privada e controles de publicação. |

**O carregamento acompanha o caminho de execução.** Perfis nativos Claude declaram suas skills; o adaptador `agy` lista explicitamente os arquivos atribuídos e exige sua leitura; lotes Codex identificam os procedimentos aplicáveis. Os agentes consultam as orientações e seções pertinentes à tarefa, mantendo o contexto focado.

Skills externas são fixadas em commits revisados e publicadas com hashes, referências de origem e um `ADAPTACAO-PACTUM.md` específico do projeto. Essa adaptação prevalece sobre a orientação importada. **Uma skill não concede ferramentas, acesso a arquivos ou permissão de deploy**: o contrato, as instruções do projeto e os controles de execução continuam definindo esses limites.

Consulte os [procedimentos do projeto](.claude/skills/), as [skills publicadas](.agents/skills/), os [perfis Claude](.claude/agents/) e a [preparação das skills externas](orquestracao/preparacao-skills/README.md).

## 🛡️ Controles que tornaram a colaboração revisável

| Controle | Implementação concreta |
| --- | --- |
| **Expectativa antes da implementação** | Oráculos de domínio recebem expectativas e tipos do cenário, sem as fórmulas implementadas; tarefas documentadas começaram com testes em vermelho. |
| **Execução externa restrita** | O caminho `agy` homologado usa workspace descartável, allowlists de arquivos exatos, hooks preventivos, leases de invocação e patches candidatos. Os caminhos nativos Claude/Codex têm controles próprios e não são descritos como o mesmo sandbox. |
| **Fontes protegidas** | Hashes cobrem insumos canônicos, marca, referências aprovadas e configuração protegida. Mudanças autorizadas de baseline têm evidências explícitas de antes/depois. |
| **Papéis separados** | Implementadores escrevem; revisores/juízes inspecionam. Hashes de candidato vinculam o relatório ao código efetivamente avaliado. |
| **Verificação conforme o risco** | R1: portão + juiz. R2: acrescenta revisor. R3: acrescenta aprovação humana do diff. O portão completo cobre integridade, tipos, lint, testes unitários/de navegador, marca e guardas. |
| **Disciplina de dependências e skills** | Versões exatas, instalação pelo lockfile e skills revisadas. Skills externas são fixadas por commit; cópias publicadas são conferidas por hash. |
| **Atribuição honesta** | Modelos pedidos e observados, falhas, limites de cota, dispensas e revisões incompletas são distinguíveis nos registros. |

Os controles evoluíram com a mudança dos ambientes de execução. As [notas de agentes e guardas](docs/agentes-e-guardas.md) e as [decisões](orquestracao/decisoes.md) documentam essa história; permissões históricas não autorizam executar hoje um fluxo antigo.

## 🔎 Evidências que vale a pena abrir

| Exemplo | O que demonstra |
| --- | --- |
| [T-006/T-007 · decisões](orquestracao/decisoes.md) | Oráculo independente do replay em vermelho, implementação e revisão na predefinição 1, preservando o oráculo. |
| [T-030/T-031 · registro de IA](processo/registro-ia.md) | Cadeia real só Claude: implementação/revisão Sonnet e julgamento Opus, com o modelo de implementação observado no registro. |
| [RF-03 · verificação](orquestracao/refino-frontend/verificacao-RF-03.md) | Especialistas Codex coordenados, achados de UI e correções; C1 histórico com 79 testes unitários, 162 verificações de navegador e 52 de guardas aprovados naquele candidato. |
| [GRAPHIFY-01 · evidências de configuração](orquestracao/execucoes/GRAPHIFY-01/) | Adoção do grafo e integração explícita às regras de desenvolvimento. |
| [LIMPEZA-02 · registro de entrega](orquestracao/execucoes/LIMPEZA-02/relatorio.md) | Remoção do prompt histórico de setup sem perder integridade das referências; evidências de build e HTTP. |

> **Estado da validação:** execuções históricas verdes certificam seus próprios candidatos. Um portão completo posterior atingiu timeout, sua repetição foi encerrada a pedido do Lucas e novas suítes foram dispensadas na limpeza para entrega. O último build de limpeza passou; este README não declara C1 completo verde no HEAD atual nem publicação remota verificada. [Detalhes da entrega →](docs/entrega.md)

## 🏗️ Arquitetura do produto

```mermaid
flowchart LR
    D["Insumos sintéticos versionados · JSON, CSV e Markdown"] --> B["Build · esquemas, hashes e módulos gerados"]
    B --> E["Motor de domínio em TypeScript puro"]
    E --> P["Projeção no evento escolhido"]
    P --> UI["Jornada React · campus, cartões e documentos"]
    UI --> V["dist estático · Vercel"]
    N["Cursor do replay · guiado/livre e URL"] --> P
    classDef product fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class E,P,UI product;
```

**React · TypeScript · Vite · Tailwind CSS · Base UI · Zod**. A verificação histórica usa Vitest, Playwright e axe. Dinheiro usa centavos inteiros; água usa metros cúbicos inteiros. A disponibilidade é conferida antes da escolha de versões de documentos/dados. A interface não inventa um veredito global de cumprimento a partir de estados operacionais separados.

<a id="run"></a>

## 🚀 Executar localmente

Use **Node 26.13.1** e **npm 11.19.0**, com o [lockfile](package-lock.json) exato.

```sh
npm ci
npm run dev
```

Para construir e abrir o artefato de produção, sem executar testes:

```sh
npm run build
npm run preview
```

O preview usa `http://127.0.0.1:4173/` por padrão. No Windows preparado, use `./ferramentas/setup/npm.ps1` no lugar de `npm`; o lançador confere o binário local do Node. Prefira um computador com viewport a partir de **1280 × 720**.

**Publicado na Vercel:** [pactum-three.vercel.app](https://pactum-three.vercel.app/). Para publicar sua própria instância, importe o repositório com raiz `.`. [vercel.json](vercel.json) define Vite, comandos de instalação/build, `dist/` e cabeçalhos de segurança. Não são necessárias variáveis de ambiente nem chaves de API de IA. Histórico, ferramentas de agentes e pacotes de referência são material de desenvolvimento/build; somente `dist/` é servido. [Operação →](docs/operacao.md)

## 🗂️ Mapa do repositório

| Caminho | Finalidade |
| --- | --- |
| [`src/`](src/) | Motor de domínio, replay, cena do campus, interface e textos EN/PT-BR. |
| [`dados/canonico/`](dados/canonico/) | Cenário adotado e evidências sintéticas. |
| [`testes/`](testes/) · [`e2e/`](e2e/) | Oráculos independentes, guardas e os doze cenários de aceitação. |
| [`.claude/`](.claude/) · [`.codex/`](.codex/) · [`.agents/`](.agents/) | Perfis nativos e skills reutilizáveis. |
| [`ferramentas/agentes/`](ferramentas/agentes/) | Roteamento, adaptadores, limites de contexto e integridade dos candidatos. |
| [`orquestracao/`](orquestracao/) | Contratos, decisões, proveniência, evidências de execução e lotes de refino. |
| [`processo/registro-ia.md`](processo/registro-ia.md) | Registro do trabalho real de IA. |
| [`design/branding/`](design/branding/README.md) | Identidade oficial, fontes locais, tokens e proveniência dos ativos. |
| [`docs/`](docs/README.md) | Arquitetura de referência, case, operação e notas de entrega. |

Distribuições originais permanecem onde a integridade/proveniência as exige. Caches locais, credenciais, dependências instaladas e aliases gerados de execução ficam fora do Git. O prompt antigo de setup foi retirado da árvore ativa; suas referências aprovadas são conferidas por um manifesto independente.

---

<div align="center">

**Pactum · Compromissos em operação.**<br>
Direção de produto e aprovações: **Lucas Ibanez** · case Norte Compass<br>
Cenário sintético · 2035

<sub>Nomes, logos e badges dos fornecedores identificam ferramentas utilizadas na construção, sem indicar endosso. Os badges (Shields.io) e o símbolo ChatGPT (Wikimedia Commons) carregam apenas na visualização deste documento e não são dependências do aplicativo.</sub>

[English](README.md) · [Português brasileiro](README.pt-BR.md)

</div>
