# Laura Narume — imagens da analista da Pactum

Fonte única das ilustrações da guia da jornada do MVP (decisão JORNADA-01). Leia este arquivo antes de usar qualquer imagem da analista no frontend. O contrato de UI vigente é [orquestracao/tarefas/API-JORNADA.md](../../../orquestracao/tarefas/API-JORNADA.md).

## Quem é

**Laura Narume, analista da Pactum.** Personagem fictícia, narradora da jornada guiada. Não representa uma pessoa real nem fala por ninguém do cenário. Narra o caso com as falas fixas do contrato; não conversa, não decide e não autoriza atos.

## Origem

Ilustrações geradas com IA pelo Lucas em 01/12/2026 e entregues em PNG e WebP. Estilo plano de cartum, terno grafite e detalhes íris, coerentes com a paleta Grafite + Íris do kit. Conferidas pelo orquestrador antes de entrar: 32 arquivos, quadrados (512 e 1024 px), fundo transparente; PNG em paleta indexada com transparência e só os blocos essenciais (sem texto nem metadados); WebP com canal alfa, sem EXIF nem XMP. Ferramenta da geração: Claude, conforme o Lucas, que confirmou que os termos permitem esse uso.

## Arquivos

Cada pose existe em quatro arquivos: `analista_<pose>_512.webp`, `analista_<pose>_1024.webp`, `analista_<pose>_512.png` e `analista_<pose>_1024.png`.

| Pose | O que mostra | Quando usar |
| --- | --- | --- |
| `boas_vindas` | Acena, segurando o tablet | Abertura (etapa Início) |
| `sem_dados` | Mãos abertas, expressão de "ainda não dá para afirmar" | Lacuna de evidência; total desconhecido |
| `analisando` | Lê o tablet | Evidência chegando, exame, acompanhamento |
| `atencao` | Indicador erguido, expressão séria | Achado, prazo, distinção que não pode ser confundida |
| `pensativa` | Mão no queixo | Contestação, ressalva, algo que ainda não está provado |
| `apresentando` | Mão estendida, apresentando | Comunicar, encaminhar, concluir |
| `confirmacao` | Polegar para cima | Confirmação de um fato específico (por exemplo, crédito confirmado); nunca como selo geral de "tudo certo" |
| `avatar` | Busto em recorte redondo | Usos compactos: identificação ao lado do nome, região estreita |

## Pose por passo da jornada

| Passo | Pose |
| --- | --- |
| Início | `boas_vindas` |
| E00 | `sem_dados` |
| E01 | `analisando` |
| E02 | `atencao` |
| E03 | `apresentando` |
| E04 | `atencao` |
| E05 | `pensativa` |
| E06 | `analisando` |
| E07 | `apresentando` |
| E08 | `atencao` |
| E09 | `pensativa` |
| E10 | `atencao` |
| E11 | `pensativa` |
| E12 | `analisando` |
| E13 | `atencao` |
| E13B | `confirmacao` |
| E14 | `atencao` |
| A conta | `analisando` |
| Conclusão | `apresentando` |

A conclusão usa `apresentando`, não `confirmacao`: o fim do caso não tem selo de "tudo certo" (roteiro §10).

## Como usar no frontend

- **Formato:** WebP no aplicativo; os PNG ficam como origem e alternativa para usos fora do app (documentos, apresentações).
- **Importação:** pelo Vite, direto desta pasta (por exemplo, `import laura512 from '../../design/personagens/analista/analista_atencao_512.webp'`), para o build gerar o arquivo com hash. Não copie as imagens para `src/` nem para `public/`.
- **Tamanho:** `srcset` com as versões de 512 e 1024 (`512w`, `1024w`) e `sizes` coerente com o espaço; reserve o espaço com `width`, `height` e `aspect-ratio: 1` para não haver salto de layout.
- **Acessibilidade:** a imagem é o retrato da guia. Nome acessível: "Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)", igual em todas as poses. Não descreva a pose no texto alternativo, porque a fala já carrega o conteúdo. Se uma pose aparecer só como ornamento ao lado de um retrato já nomeado, use `alt=""`.
- **Movimento:** a troca de pose acompanha a troca de passo, sem animação contínua; com `prefers-reduced-motion`, a troca é direta.
- **Vazamento:** a pose de um passo nunca aparece antes dele (inclusive em pré-carregamento visível ou em texto alternativo).

## Não fazer

- Não recortar, recolorir, espelhar, distorcer nem compor novas poses a partir destas.
- Não pôr texto, número, balão de fala ou logotipo dentro da imagem.
- Não usar como foto nem sugerir que é uma pessoa real.
- Não usar a analista para afirmar algo que não esteja nas falas do contrato.
- Não alterar estes arquivos: a pasta é protegida e só muda por decisão do Lucas, com revisão da baseline de proteção.
