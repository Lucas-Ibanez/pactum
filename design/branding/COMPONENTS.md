# Componentes e estados

Especificações operacionais do kit. Reutilizar componentes acessíveis e primitivos do projeto; os exemplos HTML/CSS demonstram aparência, não substituem toda a lógica de um design system.

| Componente | Anatomia e comportamento |
|---|---|
| Cabeçalho | Marca horizontal; contexto do campus; navegação; posição do cenário. Fundo grafite, conteúdo legível |
| Navegação | Cinco destinos; nome acessível; item atual com `aria-current="page"`. Rotas usam links; abas locais usam padrão de tabs completo |
| Botão primário | Íris/branco no claro; um por contexto; rótulo com verbo; 40 px de altura visual, 44 px em toque |
| Botão secundário | Superfície clara, texto tinta, borda funcional; mesma altura do primário |
| Campo | Label persistente, controle, ajuda e erro associado. Placeholder não substitui label |
| Cartão de obrigação | Nome, estado, dado disponível, limitação, responsável/ação e acesso à evidência |
| Estado | Ícone + texto; cor contextual. A forma visual não calcula o estado |
| Tabela | Cabeçalho claro, unidade na coluna, valores à direita, divisórias horizontais. Sem cor em todas as linhas |
| Evidência | Título, origem, versão, período, disponibilidade e referência ao trecho utilizado |
| Painel de detalhe | Título, contexto, conteúdo e ação. Regiões não modais preservam a navegação do restante da tela |
| Diálogo | Apenas decisão ou conteúdo realmente modal; título acessível; foco contido; Escape e retorno ao acionador |
| Histórico | Data, ator e acontecimento; ordenado pela sequência canônica, não pela ordenação textual dos IDs |
| Timeline | Cinco capítulos e estado atual. Não é barra de conformidade nem substitui os 16 eventos |
| Pino do campus | Botão HTML sobre SVG, label visível/acessível e equivalente em lista; alvo de toque adequado |
| Aviso de IA | “Proposta de ficha preparada por IA”, fonte e situação de revisão; não aparenta regra vigente |

## Exemplo de cartão inicial — água

**Água da rede**  
Estado: **Evidência insuficiente**  
Cobertura: **29 de 30 dias**  
Volume observado: **12.420 m³**  
Explicação: falta uma leitura para completar o mês; o total completo ainda é desconhecido.  
Ações: Ver regra · Ver evidências · Ver responsável.

## Exemplo de cartão inicial — financeiro

**Aporte comunitário**  
Estado: **Recebimento parcial**  
Recebido: **US$ 350 mil de US$ 500 mil — 70%**  
Ainda devido: **US$ 150 mil**.  
Ações: Ver obrigação · Ver comprovante · Ver garantia.

A barra de 70% representa recebimento financeiro confirmado. O mesmo componente não pode representar “licença social”, completude hídrica e percentual de garantia como uma métrica comum.

## Estados de interação

- **Default:** ação e hierarquia compreensíveis.
- **Hover:** cor/borda discreta; nenhuma informação essencial depende dele.
- **Focus-visible:** foco imediato, sem recorte por `overflow: hidden`.
- **Pressed:** confirmação visual curta, sem mover o conteúdo.
- **Disabled:** indisponibilidade coerente com o domínio; motivo visível fora do controle quando necessário.
- **Loading:** ação em andamento preserva tamanho e rótulo contextual. Não usar carregamento para ocultar um erro.
- **Invalid:** mensagem específica e `aria-describedby`; `aria-invalid="true"` no campo.

## Estados de conteúdo

| Estado | Comunicação |
|---|---|
| Vazio legítimo | “Nenhum registro disponível neste momento do cenário.” |
| Evidência ausente | Informar a lacuna e a conclusão que fica limitada |
| Documento indisponível | Informar o problema, manter referência e permitir ação de recuperação pertinente |
| Em revisão | Manter achado, alegação e responsável pela revisão identificados |
| Divergência | Preservar fontes conflitantes; não sobrescrever silenciosamente |
| Erro de interface | Explicar o que falhou; não alterar estado do caso como efeito colateral |

## Composição

Cartões com raio de 8 px e padding de 24 px no desktop / 16 px no celular. Controles com raio de 6 px. Linhas e agrupamentos simples não precisam de contêiner com borda. Sombras em popovers e diálogos, não em todos os cartões.

O kit disponibiliza CSS de referência. Se o projeto já possui componentes shadcn/Base UI, aplicar os tokens a eles e conservar comportamento de teclado, foco, labels e estados existentes.
