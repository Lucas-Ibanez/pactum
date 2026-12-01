# Pactum — arquivo mestre de design e branding

**Versão do pacote 1.1.0 · 30/11/2026 · Norte Compass · Lucas Ibanez**

## Papel deste arquivo

Este é o arquivo mestre da pasta de design e branding. O agente chega aqui pelo [AGENT.md da raiz](../../AGENT.md). Leia este arquivo integralmente antes de escolher os guias e recursos da tarefa.

O fluxo é: **AGENT.md da raiz → este README.md → guias especializados → ativos e implementação → verificações**. Este arquivo organiza o uso do kit; `DESIGN.md` continua sendo o guia de direção visual.

**Resolução de caminhos:** salvo indicação expressa de “raiz do projeto”, todos os caminhos curtos neste arquivo e nos guias especializados são relativos a `design/branding/`. Assim, `assets/`, `tokens/` e `styles/` ficam dentro desta pasta. Os caminhos usados internamente por CSS, SVG, fontes e pela galeria permanecem relativos aos respectivos arquivos.

Kit de referência e ativos para construir o frontend da Pactum. Inclui identidade, vetores reais, fontes locais, tokens, regras de interface, movimento, acessibilidade, exemplos e uma galeria navegável. Não é o aplicativo do MVP nem contém o pacote canônico completo de eventos/documentos.

## Comece aqui

1. Leia [AGENT_RULES.md](AGENT_RULES.md) e [DESIGN.md](DESIGN.md) para conhecer as regras de implementação e a direção visual.
2. Consulte [BRAND.md](BRAND.md), [LOGOS.md](LOGOS.md), [TYPOGRAPHY.md](TYPOGRAPHY.md) e [COLORS.md](COLORS.md) para aplicar a identidade.
3. Use [SCREEN_BLUEPRINTS.md](SCREEN_BLUEPRINTS.md), [COMPONENTS.md](COMPONENTS.md), [MOTION.md](MOTION.md) e [ACCESSIBILITY.md](ACCESSIBILITY.md) ao implementar.
4. Use os SVGs em `assets/logos/svg/`, as fontes em `assets/fonts/` e os tokens em `tokens/`.
5. Examine [preview.html](preview.html). A partir da raiz do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e acesse `http://127.0.0.1:8000/design/branding/preview.html`.
6. Siga [IMPLEMENTATION.md](IMPLEMENTATION.md) para copiar os recursos ao frontend. A partir da raiz do projeto, execute `python3 design/branding/scripts/verify_package.py` para conferir o kit.

## Consulta por tarefa

| Tarefa | Ler | Consumir ou verificar |
|---|---|---|
| Aplicar nome e assinaturas | `BRAND.md` | Textos exatos e usos por contexto |
| Inserir uma logo | `LOGOS.md` | `assets/logos/manifest.json` e SVG adequado |
| Definir cor, contraste e tipografia | `COLORS.md`, `TYPOGRAPHY.md` | `tokens/` e `assets/fonts/` |
| Construir uma tela | `DESIGN.md`, `SCREEN_BLUEPRINTS.md`, `CONTENT.md` | Componentes ligados ao domínio canônico |
| Construir ou ajustar componentes | `AGENT_RULES.md`, `COMPONENTS.md`, `ACCESSIBILITY.md` | `styles/` e `examples/`, adaptados ao projeto |
| Implementar animação | `MOTION.md`, `ACCESSIBILITY.md` | Presets e `examples/motion.mjs` |
| Integrar recursos e estilos | `IMPLEMENTATION.md` | Arquivos do kit nos caminhos públicos descritos |
| Iniciar uma tarefa com a IA | `PROMPT_PARA_AGENTE.md` | Prompt que começa pelo `AGENT.md` da raiz |
| Conferir a entrega | `qa/VERIFICATION.md` | Galeria, relatórios e scripts de integridade |

Leia os guias da tarefa antes de editar o frontend. `AGENT_RULES.md` conserva as instruções especializadas da versão anterior; ele não substitui o encaminhamento pelo `AGENT.md` da raiz e por este arquivo mestre.

## Conteúdo

| Local | Finalidade |
|---|---|
| `DESIGN.md` | Direção principal, prioridades e regras que o agente deve preservar |
| `AGENT_RULES.md` | Instruções objetivas para o agente de código |
| `BRAND.md` | Nome, slogan, assinatura e voz |
| `LOGOS.md` | Catálogo, escolhas de uso, área de proteção e limites de tamanho |
| `COLORS.md`, `TYPOGRAPHY.md` | Cor, contraste, famílias e hierarquia |
| `MOTION.md`, `COMPONENTS.md` | Comportamento visual e componentes |
| `SCREEN_BLUEPRINTS.md`, `CONTENT.md` | Organização das telas e conteúdo correto do caso |
| `ACCESSIBILITY.md`, `IMPLEMENTATION.md` | Acesso e integração |
| `PROMPT_PARA_AGENTE.md` | Prompt pronto para iniciar a implementação |
| `assets/logos/` | 40 SVGs, manifesto e geometria mestre |
| `assets/fonts/` | WOFF2, TTF de origem e licenças OFL |
| `tokens/`, `styles/` | Tokens JSON/CSS, estilos de referência e ponte opcional para Tailwind |
| `examples/` | Componente React de marca, movimento nativo e dados exclusivos da prévia |
| `references/` | As três pranchas originais aprovadas e o documento de identidade |
| `qa/` | Relatório das verificações executadas e contrastes calculados |
| `../../MANIFEST.json` | Arquivos e checksums SHA-256 de toda a entrega |

## O que foi aprovado e o que este kit especifica

**Escolhas aprovadas na conversa:** nome Pactum; frases exatas; paleta Grafite + Íris e neutros; IBM Plex Sans e Mono; hierarquia; símbolo arredondado com duas peças e encaixe curvo; composições horizontal/vertical e com assinaturas.

**Especificação operacional deste kit:** medidas de proteção, tamanhos mínimos, raios, sombras, estados de interação, durações, pontos de quebra e semântica de cores. São decisões práticas coerentes com o briefing, prontas para uso e ajuste em implementação; não são resultados de testes com usuários.

Os SVGs são vetorização da referência aprovada. As letras foram compostas com a fonte IBM Plex Sans real e convertidas em curvas. As imagens anteriores eram pranchas geradas; pequenas diferenças tipográficas entre a prancha e o vetor refletem essa normalização. Não há bitmap disfarçado de SVG.

## Prompt rápido

> Comece pelo AGENT.md da raiz do projeto e siga para design/branding/README.md. Use o arquivo mestre para escolher os guias da tarefa. Preserve os vetores, fontes, nomes, slogans, cores e hierarquia aprovados. Implemente a interface segundo os blueprints e os dados canônicos. Não use a prévia ou o fixture visual como motor do caso. Consulte PROMPT_PARA_AGENTE.md para o roteiro completo.

## Escopo técnico

O kit é compatível com o frontend React/TypeScript/Vite e estilos Tailwind ou CSS. Não instala dependências no aplicativo e não atualiza versões da stack. O repositório e seu lockfile governam as versões. A fluidez fornecida usa CSS e Web Animations API; a biblioteca Motion não é obrigatória.

## Manutenção opcional

Comandos executados a partir da **raiz do projeto**:

- `python3 design/branding/scripts/build_tokens.py`: regenera o CSS de tokens e a ponte Tailwind a partir do JSON.
- `python3 design/branding/scripts/rebuild_logos.py`: recompõe os SVGs; requer as dependências de `design/branding/scripts/requirements-build.txt`.
- Após alterações intencionais, `python3 design/branding/scripts/refresh_manifest.py` atualiza o manifesto da raiz; depois execute `python3 design/branding/scripts/verify_package.py`.

Atualizar hashes não valida uma alteração de design. Conferir visualmente as novas versões e registrar mudanças pertinentes.
