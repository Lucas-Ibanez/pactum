# pactum

**Pactum — Compromissos em operação.** Bootstrap local para o case Norte Compass. Cenário inteiramente fictício de 2035.

O shell contém cabeçalho oficial, um cartão do acordo e um detalhe acessível com D01. Motor, replay, cena, dashboards e IA de produto não foram implementados. Consulte o [desbloqueio atual do setup](docs/desbloqueio-setup.md) e o [relatório inicial preservado](orquestracao/relatorios/BOOT-setup.md).

```powershell
./ferramentas/setup/npm.ps1 ci
./ferramentas/setup/npm.ps1 run build
./ferramentas/setup/npm.ps1 run dev
```

Abra a URL local informada pelo Vite. [Operação e comandos](docs/operacao.md) detalham a ordem e os efeitos de geração. O launcher usa **Node 26.13.1 local** e **npm 11.19.0**, preservando o Node global 24.21.0. O binário oficial agy 1.5.20 está no cache e pode ser chamado com `./ferramentas/setup/agy.ps1 --version`; nenhum instalador global ou login foi executado. .node-version fixa 26.13.1. Veja os códigos finais no [relatório de desbloqueio](orquestracao/relatorios/BOOT-desbloqueio.md).

Entradas recebidas preservadas:

| Fonte | Raiz resolvida | Arquivos / entradas do manifesto | Hash da árvore (inventário ordenado) |
| --- | --- | --- | --- |
| MVP 3.0, cenário 2.0, roteiro 2.1 | pacto_mvp_pacote-completo_v3/pacto_mvp_completo_v3/ | 68 / 67 | `3690d2633311b95310f7e06c8b428fb9d935298e2d52647c8cc6c192b721837a` |
| Branding 1.1.0 | pactum_branding-design_kit_v1.1/pactum-branding-design-v1.1/ | 93 / 92 | `456e44b23648ca85bd8647011075b06cbd2a8faab772fcd89752dedc6f0e91c6` |

O hash integral do kit e os hashes dos manifestos estão em [orquestracao/insumos.json](orquestracao/insumos.json), fonte gerada desta conferência. A importação não modifica originais, recusa conflito local e valida novamente as raízes. `dados/canonico/` espelha integralmente a pasta 02. `design/branding/` espelha o kit. `03_originais/` permanece histórico. O hash de pasta usa o JSON do inventário de caminhos/tamanhos/SHA-256; não é hash de ZIP.

Comece pelo [índice da documentação](docs/README.md), [AGENTS.md](AGENTS.md) e [mestre de branding](design/branding/README.md). Os quatro anexos foram extraídos byte a byte com SHA-256. O [mapa de proveniência](orquestracao/proveniencia/arquivos.json) lista cada cópia operacional.

O MVP é conduzido pelo chat do Claude Code no VS Code (decisão ARQ-02), que atua como orquestrador. Pela decisão ARQ-01 a arquitetura usa somente Claude e Gemini: frontend, interface e responsividade com Claude; domínio, oráculo, plataforma e julgamento com Gemini via agy. Os 9 papéis podem ser validados offline com `npm run agentes:verificar`; isso não equivale a agentes autenticados. As sete skills externas estão em preparação, sem ativação.

CI foi preparada em .github/workflows/ci.yml. Publicação manual fica inativa até habilitação explícita; nenhuma conta, segredo remoto, deploy, push, commit, PR ou tag foi criado. Veja [docs/operacao.md](docs/operacao.md).
