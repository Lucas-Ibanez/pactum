# Adaptação Pactum — shadcn

> **Esta adaptação prevalece sobre o SKILL.md desta pasta.** Precedência: contrato da tarefa > AGENTS.md do workspace > kit e branding Pactum (tokens, fontes locais, logos, PT-BR) > esta adaptação > a skill original.
>
> Você roda sem terminal, rede, MCP ou instalação. Ignore comandos (`npx`, `pnpm`, `curl`, `gh`, `pip`), downloads, atualização da skill e pedidos para consultar o usuário; registre dúvidas em `riscos` ou `achados`. Use a skill como referência de leitura. Não adicione dependências.

O projeto não usa o CLI nem os registries do shadcn e não tem components.json. A base de componentes é Base UI (@base-ui/react) com Tailwind 4 e os tokens Pactum. Não rode o CLI (a versão de referência seria 4.23.1), não adicione componentes, registries, presets, temas nem dependências, e não substitua tokens. O bloco "Current Project Context" não se aplica. Use as regras de rules/ (composição, formulários, acessibilidade, estilo e ícones) como critério de qualidade, mapeando para Base UI e os tokens existentes. Os ícones do projeto são lucide-react. Foram omitidos scripts/, evals/, agents/, assets/ e mcp.md.
