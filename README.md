<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/branding/assets/logos/svg/pactum-horizontal-reverse.svg">
  <source media="(prefers-color-scheme: light)" srcset="design/branding/assets/logos/svg/pactum-horizontal-color.svg">
  <img src="design/branding/assets/logos/svg/pactum-horizontal-color.svg" alt="Pactum" width="280">
</picture>

# Pactum Campus

**Compromissos em operação.**

A working MVP for following commitments through evidence, events and time.<br>
Built for the Norte Compass case, with a documented process across Claude, ChatGPT, Gemini and Codex.

[**English**](README.md) · [Português brasileiro](README.pt-BR.md)

### 🌐 [Explore the live MVP](https://pactum-three.vercel.app/)

<a href="https://claude.com/"><img src="https://img.shields.io/badge/Claude-D97757?style=for-the-badge&amp;logo=claude&amp;logoColor=white" alt="Claude — Anthropic"></a>
<a href="https://chatgpt.com/"><img src="https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg" alt="ChatGPT symbol — OpenAI" width="28" height="28"> <img src="https://img.shields.io/badge/ChatGPT-0B8067?style=for-the-badge" alt="ChatGPT — OpenAI"></a>
<a href="https://gemini.google.com/"><img src="https://img.shields.io/badge/Gemini-8E75B2?style=for-the-badge&amp;logo=googlegemini&amp;logoColor=white" alt="Gemini — Google"></a>
<a href="https://openai.com/codex/"><img src="https://img.shields.io/badge/Codex-171522?style=for-the-badge" alt="Codex — OpenAI"></a>

**16 events** · **23 documents** · **8 journey stages** · **EN / PT-BR**

[The MVP](#mvp) · [AI contributions](#ai) · [Agent architecture](#agents) · [Context engineering](#context) · [Skills](#skills) · [Run locally](#run)

</div>

---

<a id="mvp"></a>

## 🏛️ The MVP

Pactum explores how to follow commitments around AI infrastructure. Infrastructure commitments rarely resolve into a single green light. Evidence can be incomplete, a financial transfer can be authorized without being received, and an announced sale can leave continuity conditions unresolved.

**Pactum makes those distinctions visible.** The fictitious Campus Horizonte scenario follows water obligations, financial contributions, a guarantee and ownership continuity in 2035. An isometric campus connects each subject to its current state and supporting documents. Laura Narume, a fictional analyst, guides the reader through the evidence.

| Experience | What an evaluator can explore |
| --- | --- |
| 🧭 Guided or free navigation | Follow the sequence, or select a stage/event directly; returning to guided mode restores its saved position. |
| 📄 Inspectable evidence | Open the documents available at the selected moment, with identifiers, provenance and readable content. |
| ⏳ Knowledge at a point in time | Separate what is known now from what becomes available later. Missing evidence remains missing. |
| 🧮 Deterministic results | Water, money and deadlines come from a TypeScript domain engine; the interface consumes its projections. |
| 🌐 Personal preferences | English by default, complete PT-BR content, light/dark appearance and keyboard navigation. |

The MVP runs as a static application. It has **no live AI calls, authentication, payments, uploads or remote database**. AI helped build the product; the case itself is replayed from versioned synthetic data. The scenario is inspectable in the browser bundle, so chronological disclosure is a narrative rule, not an access-control boundary.

<a id="ai"></a>

## 🤖 How AI contributed

AI participated in requirements, technical debate, synthetic scenario preparation, implementation, test design, review, visual refinement and delivery preparation. **Lucas retained product direction, approval of plans and sensitive changes, and the decision to integrate or publish.**

| Tool / ecosystem | Contribution in this repository | Evidence to inspect |
| --- | --- | --- |
| **ChatGPT · OpenAI** | Early scenario and architecture proposals; comparison of engineering approaches with Claude. Earlier materials remain distinct from the adopted scenario. | [Consolidated stack](docs/stack-v2.md), [original materials](pacto_mvp_pacote-completo_v3/pacto_mvp_completo_v3/03_originais/) |
| **Claude · Anthropic** | Architecture consolidation; Claude Code orchestration; implementation, review and judgment through different model roles. Laura's supplied illustrations were generated with Claude, as recorded by Lucas. | [Decisions](orquestracao/decisoes.md), [native profiles](.claude/agents/), [illustration provenance](design/personagens/analista/README.md) |
| **Gemini · Google** | Specialist tasks through the `agy` adapter: types, independent oracles, replay, interface, evidence and economic analysis; also review/judgment when assigned by the selected preset. | [Execution records](orquestracao/execucoes/), [routing](orquestracao/roteamento.json), [AI work log](processo/registro-ia.md) |
| **Codex · OpenAI** | Initial repository setup and local infrastructure; later frontend refinement with its own specialist agents, bilingual presentation and delivery cleanup. | [Setup report](orquestracao/relatorios/BOOT-setup.md), [Codex profiles](.codex/agents/), [refinement records](orquestracao/refino-frontend/) |

ChatGPT and Codex are different tools in the same OpenAI ecosystem. Likewise, **model provider, execution tool and subscription quota were tracked separately**: a Claude model routed through `agy` did not necessarily consume the Claude Code subscription.

The [work log](processo/registro-ia.md) records what actually ran, including failed attempts, quota limits and corrections. The [decision log](orquestracao/decisoes.md) explains why the architecture changed.

<a id="agents"></a>

## 🧩 The agent architecture

### Human direction, specialist execution, separate review

The construction workflow used explicit task contracts rather than delegating an unrestricted copy of the whole project. A contract identifies inputs, exact writable files, forbidden actions, acceptance criteria and the candidate to review.

```mermaid
flowchart TD
    H["Lucas · product direction and approvals"] --> O["Main session · orchestrator"]
    O --> C["Task contract · scope, sources and criteria"]
    C --> B["Scout · read-only discovery"]
    C --> T["Independent oracle · expected behavior"]
    C --> I["Implementers · domain, UI, usability, platform"]
    T --> G["Deterministic gate · candidate checks"]
    I --> G
    G --> R["Reviewer · read-only"]
    R --> J["Judge · evidence against criteria"]
    J --> A["Human approval when required"]
    A --> V["Versioned candidate and integration"]
    J -. "Findings within correction limits" .-> O
    classDef human fill:#171522,color:#ffffff,stroke:#B8A6FF;
    classDef control fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class H,A human;
    class C,G,R,J control;
```

This diagram shows the fuller review path. Low-risk tasks can use the shorter **gate → judge** path; higher-risk work adds review and human approval. Late delivery work also records explicit human waivers of further test execution. The workflow is evidence of the process used, not a claim that every historical candidate passed every gate.

<details>
<summary><strong>The nine roles in the construction workflow</strong></summary>

| Role ID | Responsibility | Boundary |
| --- | --- | --- |
| `orquestrador` | Plans work, coordinates execution, integrates candidates and records decisions. | Keeps the human approval boundary. |
| `batedor` | Locates relevant files and reports findings. | Read-only. |
| `dominio` | Implements domain rules and replay in the authorized scope. | Does not rewrite expected outcomes to fit code. |
| `oraculo` | Writes independent expectations/tests from types, the scenario and reference documents. | Does not inspect implemented formulas. |
| `interface` | Implements screens, components and the campus scene. | Consumes projections; does not recalculate domain rules. |
| `usabilidade` | Checks user journeys, accessibility and browser behavior. | Preserves the acceptance criteria. |
| `plataforma` | Handles authorized build, CI and delivery infrastructure. | No publication without authorization. |
| `revisor-claude` | Reviews the exact candidate and supporting evidence. | Read-only; the ID is historical. |
| `juiz-gemini` | Judges criteria and unresolved findings. | Read-only; the ID is historical. |

Role names do not permanently identify a provider. In the Claude-only preset, for example, `juiz-gemini` is a Claude Opus role. The preserved [reference architecture](docs/arquitetura-agentica-v3.md) describes the initial design; [AGENTS.md](AGENTS.md) and the later decisions define the applicable configuration.

</details>

### Four quota presets, followed by a Codex refinement phase

Presets changed **who executed each role and which quota was consumed**. Task scope, independent expectations, protected inputs and review responsibilities remained explicit.

| Configuration | Main session | Other roles and execution | Recorded use |
| --- | --- | --- | --- |
| **1 · `gemini`** | Claude Code / Opus | All eight delegated roles use Gemini via `agy`: Hydrogen for discovery, Neon for the others. | Used across replay, scene, guided journey, evidence viewer and economics. “All Gemini” describes the delegated team; orchestration remains Claude. |
| **2 · `google`** | Claude Code / Opus | Gemini specialists plus Claude Sonnet for interface/usability and Claude Opus for review, routed through `agy` and Google quota. | Mixed-provider construction/review documented in ARQ-04 and T-003. |
| **3 · `ambas`** | Claude Code / Opus | Preset 2, with the read-only reviewer moved to a native Claude subagent; uses both subscriptions. | Defined as a quota fallback. Its availability is recorded; a completed product chain under preset 3 is not established by the cited records. |
| **4 · `claude`** | Claude Code / Opus | All roles native: Haiku for discovery; Sonnet for implementation/review; Opus for judgment. | Used in T-030/T-031. Remains the recorded Claude-panel preset. |
| **ARQ-07 · Codex** | Codex main session | OpenAI specialist agents for UX diagnosis, construction, browser tests, visual review and QA. | Separate frontend-refinement phase, with its own profiles and scope; not a fifth value in the quota-preset file. |

**Model families in the preserved configurations:** Claude Opus/Sonnet/Haiku 5.5; Gemini 4 Neon/Hydrogen; Codex profiles `gpt-6.1-sol`, `gpt-6.1-terra` and `gpt-6-luna`. These are the project's recorded/configured identifiers, not a promise about current provider availability or proof of the model served in every session. Observed IDs are recorded where tooling exposed them.

In presets 2/3, the routing requires a reviewer or judge from another provider. In preset 1, independence is between roles and contexts within Gemini; in preset 4, it is between roles, contexts and Claude models. **Multiple agents do not automatically mean multiple providers or independent reasoning.**

Sources: [ARQ-01–07 decisions](orquestracao/decisoes.md), [recorded preset](orquestracao/predefinicao.json), [preset transition evidence](orquestracao/execucoes/ARQ-05/predefinicoes/), [work log](processo/registro-ia.md).

### The Codex frontend team

| Agent | Configured model | Assignment |
| --- | --- | --- |
| `analista_ux` | `gpt-6.1-terra` · high | Diagnoses the journey and proposes refinement batches. |
| `construtor_ui` | `gpt-6.1-sol` · medium | Implements one assigned area. |
| `guardiao_e2e` | `gpt-6.1-sol` · medium | Maintains browser checks without weakening the twelve acceptances. |
| `revisor_visual` | `gpt-6.1-terra` · high | Compares captures against the approved direction and brand. |
| `guardiao_qa` | `gpt-6-luna` · high | Reviews scope, accessibility, temporal disclosure and validation evidence. |

The main session coordinates up to four simultaneous subagents. Parallel implementation uses disjoint file ownership; integration is serial. Direction and batch scopes are recorded before implementation. See the [phase guide](orquestracao/refino-frontend/LEIA-ME.md) and [RF-03 report](orquestracao/refino-frontend/verificacao-RF-03.md) for a concrete execution, including limits of the final independent reviews.

<a id="context"></a>

## 🧠 Context engineering with Graphify

The project used **Graphify** to navigate a code knowledge graph before opening source files. Local AST extraction in `--code-only` mode maps relationships without sending source code to an LLM API during indexing.

```mermaid
flowchart LR
    Q["Question about the code"] --> G["Graphify · query, path or explain"]
    G --> S["Focused subgraph · files and relationships"]
    S --> L["Read only the relevant source sections"]
    L --> C["Small task context · exact scope and evidence"]
    C --> A["Specialist agent"]
    A --> U["Code changes · graphify update ."]
    U -. "Refresh the local graph" .-> G
    classDef contextGraph fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class G,S,C contextGraph;
```

| Technique | Application in this project |
| --- | --- |
| **Graph before broad search** | `query` locates a concept; `path` follows dependencies; `explain` summarizes a concept; `section` retrieves a specific Markdown heading when available. |
| **Selective source reading** | Agents open the files/sections relevant to the task instead of repeatedly consuming the repository. |
| **Compact handoffs** | Review and judgment receive the diff, contract and cited evidence; native profiles request concise structured output. |
| **Externalized memory** | Contracts, decisions, snapshots and the AI log carry state across sessions. |
| **Role-specific skills** | Brand, motion, accessibility and domain guidance are loaded for the assigned role. External skills are pinned, reviewed and adapted locally. |
| **Model and effort allocation** | Lightweight discovery; implementation with specialist models; stronger models reserved for orchestration/judgment where configured. |
| **Bounded iteration** | Defined correction/replanning limits; smaller tasks use the shorter review path. Quota exhaustion is recorded rather than silently switching to paid API usage. |

**The recorded Graphify benchmark** in GRAPHIFY-01 estimated approximately **2,458 tokens per focused query versus 108,933 for the indexed code context**—about **44.3× smaller**. This is a repository-reported context estimate for that indexed snapshot, **not measured project-wide token savings, a model-quality score or a billing result**. Markdown was outside that code-only benchmark.

Actual graph queries/updates during refinement are documented in [RF-03](orquestracao/refino-frontend/verificacao-RF-03.md). Later delivery sessions recorded Windows Application Control blocking Graphify; those sessions used direct inspection and did not claim a refreshed graph. See [GRAPHIFY-01](orquestracao/decisoes.md) and [cleanup limitations](orquestracao/execucoes/LIMPEZA-02/relatorio.md).

<a id="skills"></a>

## 🧰 Skills as reusable agent expertise

Each agent combines **a role, a task contract and the skills relevant to that assignment**. A skill is a versioned `SKILL.md` playbook: it explains which references to consult, how to approach the work and what to verify. This keeps project knowledge reusable across tasks and model presets.

The [skill manifest](orquestracao/skills.json) records **15 project skills**, including four adapted from the Pactum landing repository, and **seven approved external skills**. Examples of how this expertise is assigned:

| Agent / workstream | Example skills | What they contribute |
| --- | --- | --- |
| Domain implementation | `regras-do-dominio`, `vazamento-temporal` | Units, domain contracts and evidence availability at each event. |
| Independent oracle | `oraculo-independente`, `regras-do-dominio` | Expectations derived from the scenario, without inspecting implemented formulas. |
| Interface and frontend refinement | `interface-pactum`, `marca-pactum`, `etapa-jornada`, `motion-system` | Component conventions, official identity, bounded refinement batches and reduced motion. |
| Usability and visual review | `acessibilidade-e2e`, `visual-review` | Keyboard/focus checks, accessibility guidance and structured capture comparisons. |
| Review and judgment | `veredito` | Findings tied to criteria, the exact candidate and supporting evidence. |
| Platform and delivery | `seguranca-e-deploy` | Reproducible builds, public/private configuration boundaries and publication controls. |

**Loading follows the execution path.** Native Claude profiles declare their skills; the `agy` adapter explicitly lists the assigned skill files and requires reading them; Codex batches identify the applicable playbooks. Agents read the relevant guidance and sections for their task, keeping the context focused.

External skills are pinned to reviewed commits and published with hashes, source references and a project-specific `ADAPTACAO-PACTUM.md`. That adaptation takes precedence over the imported guidance. **A skill does not grant tools, file access or deployment permission**: the task contract, project instructions and execution controls still define those boundaries.

Explore the [project playbooks](.claude/skills/), [published skills](.agents/skills/), [Claude profiles](.claude/agents/) and [external-skill preparation](orquestracao/preparacao-skills/README.md).

## 🛡️ Controls that made the collaboration reviewable

| Control | Concrete implementation |
| --- | --- |
| **Expected behavior before implementation** | Domain oracles receive scenario expectations and types, not implemented formulas; documented tasks began with failing tests. |
| **Restricted external execution** | The homologated `agy` path uses a disposable workspace, exact-file allowlists, preventive hooks, invocation leases and candidate patches. Native Claude/Codex paths have their own controls and are not described as the same sandbox. |
| **Protected sources** | Hashes cover canonical inputs, brand assets, approved references and protected configuration. Authorized baseline changes have explicit before/after evidence. |
| **Separation of roles** | Implementers write; reviewers/judges inspect. Candidate hashes connect a report to the code it actually evaluated. |
| **Risk-based verification** | R1: gate + judge. R2: adds reviewer. R3: adds human approval of the diff. The full gate covers integrity, types, lint, unit/browser checks, brand and guards. |
| **Supply-chain discipline** | Exact dependency versions, lockfile installation and reviewed skills. External skills are pinned by commit; published copies are checked by hash. |
| **Honest attribution** | Requested versus observed models, failed runs, quota limits, waivers and unfinished reviews are distinguishable in the records. |

The controls evolved as the project moved between execution environments. The [agent/guard notes](docs/agentes-e-guardas.md) and [decision log](orquestracao/decisoes.md) document that history; historical permissions are not instructions to run an old workflow now.

## 🔎 Evidence worth opening

| Example | What it demonstrates |
| --- | --- |
| [T-006/T-007 · decision log](orquestracao/decisoes.md) | Independent replay oracle in red, implementation and review in preset 1, with the oracle preserved. |
| [T-030/T-031 · work log](processo/registro-ia.md) | A real Claude-only chain: Sonnet implementation/review and Opus judgment, with the observed implementation model recorded. |
| [RF-03 · verification](orquestracao/refino-frontend/verificacao-RF-03.md) | Coordinated Codex specialists, UI findings and corrections; historical C1 with 79 unit tests, 162 browser checks and 52 guard checks passing on that candidate. |
| [GRAPHIFY-01 · configuration evidence](orquestracao/execucoes/GRAPHIFY-01/) | Graph adoption and explicit integration into the development rules. |
| [LIMPEZA-02 · delivery record](orquestracao/execucoes/LIMPEZA-02/relatorio.md) | Removal of the historical setup prompt without losing reference integrity; build and HTTP evidence. |

> **Validation status:** historical green runs certify their own candidates. A later full gate timed out, its repeat was stopped at Lucas's request, and further suites were waived for delivery cleanup. The latest cleanup build passed; this README does not claim a green full gate for the current HEAD or a verified public deployment. [Delivery details →](docs/entrega.md)

## 🏗️ Product architecture

```mermaid
flowchart LR
    D["Versioned synthetic inputs · JSON, CSV, Markdown"] --> B["Build · schemas, hashes and generated modules"]
    B --> E["Pure TypeScript domain engine"]
    E --> P["Projection at the selected event"]
    P --> UI["React journey · campus, cards and documents"]
    UI --> V["Static dist · Vercel"]
    N["Replay cursor · guided/free and URL"] --> P
    classDef product fill:#EFEDF4,color:#221F33,stroke:#5B46B2;
    class E,P,UI product;
```

**React · TypeScript · Vite · Tailwind CSS · Base UI · Zod**. Historical verification uses Vitest, Playwright and axe. Money uses integer cents; water uses integer cubic meters. Availability is evaluated before selecting document/data versions. The UI does not invent a global compliance verdict from separate operational states.

<a id="run"></a>

## 🚀 Run locally

Use **Node 26.13.1** and **npm 11.19.0**, with the exact [lockfile](package-lock.json).

```sh
npm ci
npm run dev
```

Build and inspect the production artifact, without running tests:

```sh
npm run build
npm run preview
```

The preview defaults to `http://127.0.0.1:4173/`. On the prepared Windows environment, use `./ferramentas/setup/npm.ps1` in place of `npm`; it verifies the local Node binary. Prefer a desktop viewport of at least **1280 × 720**.

**Live on Vercel:** [pactum-three.vercel.app](https://pactum-three.vercel.app/). To deploy your own instance, import the repository with root directory `.`. [vercel.json](vercel.json) defines Vite, the install/build commands, `dist/` and security headers. No environment variables or AI API keys are required. Repository history, agent tools and reference packages are build/development material; only `dist/` is served. [Operations →](docs/operacao.md)

## 🗂️ Repository map

| Path | Purpose |
| --- | --- |
| [`src/`](src/) | Domain engine, replay, campus scene, interface and EN/PT-BR text. |
| [`dados/canonico/`](dados/canonico/) | Adopted scenario and synthetic evidence. |
| [`testes/`](testes/) · [`e2e/`](e2e/) | Independent oracles, guards and the twelve acceptance scenarios. |
| [`.claude/`](.claude/) · [`.codex/`](.codex/) · [`.agents/`](.agents/) | Native profiles and reusable skills. |
| [`ferramentas/agentes/`](ferramentas/agentes/) | Routing, adapters, context boundaries and candidate integrity. |
| [`orquestracao/`](orquestracao/) | Contracts, decisions, provenance, execution evidence and refinement batches. |
| [`processo/registro-ia.md`](processo/registro-ia.md) | The record of actual AI work. |
| [`design/branding/`](design/branding/README.md) | Official identity, local fonts, tokens and asset provenance. |
| [`docs/`](docs/README.md) | Reference architecture, case, operations and delivery notes. |

Original distributions remain where integrity/provenance requires them. Local caches, credentials, dependencies and generated execution aliases are excluded from Git. The obsolete setup prompt was removed from the active tree; its approved references are verified through an independent manifest.

---

<div align="center">

**Pactum · Compromissos em operação.**<br>
Product direction and approvals: **Lucas Ibanez** · Norte Compass case<br>
Synthetic scenario · 2035

<sub>Provider names, logos and badges identify tools used in development; they do not imply endorsement. Badges (Shields.io) and the ChatGPT symbol (Wikimedia Commons) load only when viewing this document and are not runtime dependencies.</sub>

[English](README.md) · [Português brasileiro](README.pt-BR.md)

</div>
