# Pactum Campus

**Pactum — Compromissos em operação.** MVP do case Norte Compass: jornada interativa de obrigações, evidências e encaminhamentos do Campus Horizonte. Todo o cenário é fictício, situado em 2035.

O campus isométrico e a analista fictícia Laura Narume orientam a leitura dos documentos. O motor determinístico projeta água, aportes, garantia e prazos a partir de 16 eventos, mantendo evidência disponível, resultado e procedimento separados.

## Para avaliar

Use um computador, preferencialmente a partir de 1280 × 720. Na abertura, escolha inglês ou português, aparência clara ou escura e navegação guiada ou livre. O modo guiado é recomendado na primeira visita; o livre permite escolher marcos e acontecimentos. As preferências continuam disponíveis durante o caso.

Não há login, pagamentos, envio de documentos, banco remoto, analytics ou IA ao vivo. O cenário sintético é público no build; a revelação por instante organiza a narrativa e não representa controle de acesso.

## Executar e verificar

Use **Node 26.13.1 e npm 11.19.0**, com versões exatas em [package.json](package.json) e [package-lock.json](package-lock.json).

```sh
npm ci
npm run dev
```

No Windows já preparado, o lançador confere o hash do Node local:

```powershell
./ferramentas/setup/npm.ps1 ci
./ferramentas/setup/npm.ps1 run dev
```

Para produzir e abrir a última versão, sem executar testes:

```sh
npm run build
npm run preview
```

O build confere integridade, dados, marca e orçamento e produz `dist/`. O preview usa `http://127.0.0.1:4173/`. As suítes históricas continuam disponíveis no repositório, mas sua execução foi dispensada pelo Lucas neste fechamento.

## Onde encontrar

| Área | Conteúdo |
| --- | --- |
| [src/](src/) | Motor TypeScript puro, replay, jornada, cena e textos EN/PT-BR |
| [testes/](testes/) e [e2e/](e2e/) | Oráculos, guardas e 12 aceitações do roteiro |
| [dados/canonico/](dados/canonico/) | Cenário adotado e evidências sintéticas |
| [design/branding/](design/branding/README.md) | Identidade, fontes locais, tokens e licenças |
| [AGENTS.md](AGENTS.md) | Regras e arquitetura agêntica vigente, incluindo a fase Codex |
| [.codex/](.codex/), [.claude/](.claude/) e [.agents/](.agents/) | Perfis, instruções e skills preservados |
| [orquestracao/](orquestracao/) e [registro de IA](processo/registro-ia.md) | Contratos, decisões, homologações e evidências reais |
| [docs/](docs/README.md) | Operação, arquitetura, roteiro e passagem para avaliação |

As distribuições originais e os espelhos permanecem versionados por integridade e rastreabilidade. Os quatro documentos aprovados são conferidos pelo manifesto independente em `orquestracao/proveniencia/anexos.json`; o prompt de setup foi retirado da árvore ativa e continua recuperável pelo histórico do Git. Dependências instaladas, capturas, ferramentas locais, aliases de última execução e build ficam fora do Git. Somente `dist/` é publicado.

## Entrega

Veja [operação local](docs/operacao.md) e [preparação e limites da entrega](docs/entrega.md). A hospedagem escolhida para esta entrega é a **Vercel**: importe este repositório com raiz `.`; `vercel.json` define Vite, instalação congelada, `npm run build`, saída `dist/` e cabeçalhos. Não são necessárias variáveis de ambiente. O workflow Cloudflare permanece histórico e inativo. Não houve publicação remota nesta manutenção.
