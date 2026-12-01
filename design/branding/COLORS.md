# Cor e semântica

## Paleta aprovada

| Token primitivo | HEX | Uso |
|---|---|---|
| `canvas` | `#F6F5FA` | Fundo de trabalho |
| `surface` | `#FFFFFF` | Leitura, cartões e documentos |
| `ink` | `#221F33` | Texto principal |
| `muted` | `#635E73` | Texto secundário |
| `iris` | `#5B46B2` | Marca e ação principal em fundo claro |
| `lilac` | `#B8A6FF` | Marca em fundo escuro |
| `graphite` | `#171522` | Cabeçalho e regiões institucionais |
| `divider` | `#D6D1E2` | Divisórias decorativas |
| `black` / `white` | `#000000` / `#FFFFFF` | Reproduções neutras |

Como orientação visual, começar com aproximadamente 85% de neutros, 10% de marca e até 5% de acentos; o conteúdo determina a composição final. A proporção não é uma regra matemática.

## Tokens de consumo

`tokens/pactum.tokens.json` é a fonte legível por máquina. O formato é próprio e explícito; não se apresenta como exportação DTCG. `tokens/pactum.tokens.css` fornece as propriedades `--p-*` para o frontend.

Consumir papéis semânticos: `--p-canvas`, `--p-surface`, `--p-text`, `--p-text-muted`, `--p-primary`, `--p-on-primary`, `--p-selection`, `--p-control-border` e `--p-focus`. Reservar os tokens primitivos para ativos de marca e decisões específicas de identidade.

O tema claro é o padrão da aplicação. `[data-pactum-theme="dark"]` permite aplicar um contexto escuro a cabeçalho, capa ou seção institucional sem obrigar um modo escuro completo. A troca de contexto também redefine estados, foco e texto secundário.

## Estados operacionais

Estas cores complementam a paleta de marca e foram especificadas neste kit.

| Estado | Texto claro | Fundo claro | Exemplo |
|---|---|---|---|
| Atenção | `#8A4B08` | `#FFF4DD` | Evidência insuficiente |
| Confirmação delimitada | `#16624B` | `#E8F5EE` | Recebimento confirmado |
| Falha apurada | `#A12B32` | `#FDECEE` | Limite excedido |
| Informação / revisão | `#2457A6` | `#EDF4FF` | Em revisão |
| Neutro | `#635E73` | `#EFEDF4` | Aguardando documento |

O domínio define o estado e o texto. Não fazer `valor > 0 ? verde : vermelho` na interface. Ausência de dado e descumprimento são situações diferentes. Contestação não apaga o achado. Recebimento confirmado diz respeito ao financeiro, não ao campus inteiro.

Combinar cor com rótulo e ícone de função conhecida. Um ponto roxo identifica seleção; não indica “conforme”.

## Interação e contraste

- Botão primário claro: fundo `#5B46B2`, texto branco; hover `#4D3A9B`; pressionado `#403080`.
- Acento lilás em preenchimento claro recebe texto escuro; branco sobre lilás não passa no mínimo para texto comum.
- A borda decorativa `#D6D1E2` não deve ser o único meio de identificar um campo. Controles usam `#80768F` em fundo claro.
- Foco claro em íris e foco escuro em lilás, com contorno de 2 px e afastamento de 3 px. Os componentes precisam manter o contorno visível.
- Texto secundário continua legível; reduzir contraste não é uma técnica de simplificação.
- `qa/contrast-report.json` contém cálculos de luminância sRGB, pares e resultados. A avaliação cobre pares sólidos, sem transparência; não certifica a aplicação inteira.

As metas de contraste são 4,5:1 para texto comum e 3:1 para sinais funcionais e texto grande conforme os critérios aplicáveis das WCAG 2.2. Ver `SOURCES.md`.
