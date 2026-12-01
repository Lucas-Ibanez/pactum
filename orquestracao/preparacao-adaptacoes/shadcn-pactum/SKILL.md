---
name: shadcn-pactum
description: Orienta composição de componentes shadcn e Base UI já existentes na Pactum durante tarefa de interface autorizada, preservando marca e dependências.
---

# Composição shadcn para Pactum

Preparação não ativa. Este texto não autoriza iniciar interface, instalar componentes ou executar terminal. Aplicar somente depois de integração e ativação expressamente autorizadas, dentro de contrato de interface por arquivo.

Leia AGENTS.md, AGENT.md e integralmente design/branding/README.md da raiz antes de frontend. As regras de domínio, dados, stack e marca prevalecem. O nome público é Pactum; IDs e arquivos históricos com pacto permanecem.

## Contexto recebido por arquivos

Leia os arquivos autorizados do contrato para identificar componentes disponíveis, imports, Base UI, estilos e dependências. A carga desta skill não executa comandos nem busca contexto. Se faltar componente ou informação, registre a lacuna; não reconstrua configuração e não instale para descobrir.

Use a stack exata do manifesto e lockfile. Base UI é a base do projeto. Não migre para Radix, outra biblioteca de ícones, router, framework ou runtime. Nenhum pacote novo decorre desta skill.

## Escolhas de composição

- Reutilize componentes locais existentes. Consuma apenas suas APIs verificadas, sem presumir nomes ou props do catálogo externo.
- Agrupe rótulo, controle, descrição e erro com semântica acessível; mensagens e estados precisam de associação programática.
- Preserve a composição completa dos componentes existentes, como Tabs com lista de gatilhos e painéis e diálogos com título e descrição.
- Estado usa texto e ícone, além da cor. Tabelas, navegação e botões precisam manter sua semântica, teclado e foco.
- Consuma os tokens e as fontes locais da marca. Não gere tema, paleta, preset, fontes, logos ou novos tokens para acomodar um exemplo.
- Componentes ausentes podem ser propostos ao responsável dentro da stack existente; não são motivo para baixar um catálogo ou copiar recursos inteiros.

Leia [critérios de composição](references/composicao.md) para escolhas de formulários, overlays, dados e movimento. Não herde instruções, scripts ou referências do pacote externo original.

## Limites de execução

Esta skill não concede ferramentas, permissões, hooks, rede, delegação ou comandos. A eventual CLI shadcn 4.23.1 é uma restrição histórica do projeto para trabalho de plataforma explicitamente contratado, não uma ferramenta autorizada aqui. Não inicialize projeto, aplique presets, altere dependências ou use sobrescrita automática.

Dados canônicos, expectativas, gerados e branding são somente leitura. A apresentação recebe dados projetados; não recalcula regras de água, financeiro, prazos ou disponibilidade. Ausência não vira zero e valores futuros não entram em texto, rótulos acessíveis, histórico ou HTML oculto.

Entregue o diff restrito ao contrato e referências aos checks reais de teclado, foco, responsividade, movimento reduzido e disponibilidade quando aplicáveis. C1 é o portão completo do projeto, executado pelo procedimento manual ou runner isolado autorizado; esta skill não libera terminal de modelo. Não atribua aprovação a testes ou revisores não executados.
