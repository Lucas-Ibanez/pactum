# Pactum — pacote de design e branding

**Versão 1.1.0 · 30/11/2026**

## Arquitetura de navegação

| Etapa | Arquivo | Papel |
|---|---|---|
| 1 | [AGENT.md](AGENT.md) | Entrada do agente na raiz do projeto |
| 2 | [design/branding/README.md](design/branding/README.md) | Arquivo mestre: ensina a navegar e usar o kit |
| 3 | Guias e recursos em `design/branding/` | Especificações, logos, fontes, tokens, exemplos e verificações |

## Uso no projeto

Copie `AGENT.md` e a pasta `design/` para a raiz do repositório da aplicação, preservando a estrutura interna. Se já houver um `AGENT.md`, incorpore a seção de encaminhamento ao arquivo existente, preservando suas demais instruções.

O agente começa em `AGENT.md`, segue para `design/branding/README.md` e consulta os guias da tarefa. A galeria fica em `design/branding/preview.html`; servindo a raiz com `python3 -m http.server 8000 --bind 127.0.0.1`, abra `http://127.0.0.1:8000/design/branding/preview.html`.

Para conferir o pacote: `python3 design/branding/scripts/verify_package.py`.

Execute a conferência na pasta extraída antes de integrar. O manifesto verifica esta entrega; ao mesclar instruções ou editar arquivos no projeto, seus checksums mudam. Não é necessário substituir o README já existente do aplicativo por este README de distribuição.

## Preservação

Os 40 SVGs, fontes, tokens, estilos, exemplos e referências foram mantidos. Esta revisão reorganiza as pastas, o encaminhamento e as referências de navegação. As decisões de identidade e interface permanecem as mesmas.

`MANIFEST.json`, nesta raiz, cobre todos os arquivos da entrega. O arquivo mestre especializado contém as instruções completas de uso e manutenção.
