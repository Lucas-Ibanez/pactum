# Avaliação do layout proposto por Lucas

03/12/2026 · Origem Codex · estrutura de layout autorizada pelo Lucas para [RF-01](lotes/RF-01.md). Modos, idioma, tema e pontos de consulta permanecem propostas de funcionalidades posteriores. A avaliação abaixo registra a discussão que fundamentou a autorização.

Insumo: wireframe anexado por Lucas nesta conversa. Leitura direta pelo orquestrador: etapas no topo; modo, idioma e tema à direita; campus maior e navegável à esquerda; Laura com fala na base do campus; painel de análises/evidências à direita. O `analista_ux` contribuiu em somente leitura, a partir da descrição do anexo e das capturas RF-00; não examinou diretamente o anexo.

## Avaliação

O deslocamento da Laura para a área da cena é a mudança com maior potencial imediato: libera altura no painel em que hoje a fala, o acontecimento, os assuntos e as fontes disputam espaço. A intenção de dar função à cena também aproxima o mapa do acompanhamento do caso.

A divisão aproximada 55/45 já existe em `src/estilos/app.css`. A melhoria depende de distribuir a altura e de estabelecer uma ordem clara de leitura. Um quadro de campus maior pode ainda produzir um desenho menor se uma fala longa for sobreposta a ele ou consumir sua base sem planejamento.

Base examinada: fontes atuais de `Jornada.tsx`, `Palco.tsx`, `CampusIsometrico.tsx`, `ControlesHistoria.tsx`, `EvidenciasPasso.tsx`, `ContaProprietario.tsx`, `Cabecalho.tsx` e testes de composição; capturas RF-00 de E00 e conta a 1280. Nenhuma fonte foi alterada. A captura da conta mostra sua comparação começando abaixo da vista inicial; esse caso precisa orientar o novo layout.

## Composição recomendada

```text
┌───────────────────────────────────────────────────────────────────┐
│ Pactum · Campus Horizonte · Cenário fictício       Modo  Preferências│
├───────────────────────────────────────────────────────────────────┤
│ Início — Evidência incompleta — Registro recebido — … — Conclusão  │
├───────────────────────────────────┬───────────────────────────────┤
│ Campus · Representação esquemática │ Título do passo               │
│                                   │ Evento · data · ator           │
│       Cena e destaque do passo     │ Acontecimento atual           │
│                                   │                               │
│       Pontos de consulta*          │ Assuntos e estados            │
│                                   │ Dados e limitações            │
│                                   │                               │
├───────────────────────────────────┤ Evidências disponíveis        │
│ Retrato · Laura Narume             │ Documentos e metadados        │
│ Fala integral do passo             │ Fluxo único de rolagem        │
├───────────────────────────────────┴───────────────────────────────┤
│ Reiniciar caso                      Voltar    Avançar história →  │
└───────────────────────────────────────────────────────────────────┘
```

Diagrama conceitual, não desenho em escala. Asterisco: pontos de consulta, modos e preferências representam funcionalidades propostas, ainda não implementadas. A fala e os títulos do caso continuam os textos exatos existentes. Os demais rótulos novos do diagrama são sugestões para aprovação, não copy aprovada.

### 1. Cabeçalho e orientação

- Marca e contexto em uma faixa compacta; oito etapas numa faixa própria. Evitar fazer oito etapas, marca, modo, idiomas e tema disputarem a mesma linha em 1280.
- Preservar aviso de ficção e posição temporal do cenário. A data de conhecimento do evento não é o período medido nem a hora do computador.
- Colocar o título do passo junto ao seu acontecimento, no painel de leitura, como alternativa a avaliar. Isso pode retirar uma faixa de altura da composição atual; é mudança de posição explicitamente proposta, não ajuste silencioso de CSS.
- Manter diferença entre capítulo, evento atual e progresso da demonstração. Os oito destinos não representam percentual de conformidade do campus.
- Preferências têm menor peso que o avanço do caso. Em espaço reduzido, agrupar idioma/tema em menu acessível; não reduzir os alvos abaixo de 44 px.

### 2. Cena útil e legível

- Começar o estudo com duas colunas próximas de 50/50 a 55/45. A largura mínima legível do painel e o tamanho real da fala determinam o ajuste em 1280, 1440 e 1920; proporções são hipóteses para protótipo.
- Aproveitar melhor os espaços vazios do quadro antes de ampliar o desenho. Manter margens e legenda, sem molduras sucessivas.
- Primeiros candidatos a consulta são os elementos que já existem: UM-01 para a água e Acordo para suas condições. Selecionar pode focar/abrir a região correspondente do painel, com seleção equivalente por lista ou botão fora do SVG.
- O clique pode escolher o assunto disponível no instante atual. Não altera volume, regra, estado financeiro ou data do replay. Nenhum ponto, tooltip ou painel revela documento futuro.
- A relação comunidade/aporte pode ser explicada no painel; as casas permanecem contexto, sem sugerir beneficiários individuais, pagamento ou impacto comprovado.
- Se o tamanho justificar, estudar ampliar/reduzir e restaurar enquadramento, com botões e teclado. Arrastar não pode ser a única forma de acesso. Evitar rotação 3D e reformulação técnica da cena nesta primeira mudança.

### 3. Laura ancorada no palco

- Reservar uma faixa própria abaixo da cena, com o mesmo alinhamento; manter a proximidade visual com a divisória do painel sugerida no anexo.
- Fala sempre integral, com espaço flexível e fonte legível. Medir abertura e conta, que têm falas extensas; um balão pequeno no canto não oferece esse espaço.
- Retrato proporcional com a pose de cada passo, identidade e cargo existentes. Sem nova pose, recorte da imagem ou flutuação contínua.
- Não sobrepor a fala a UM-01, Acordo ou controles da cena. Se a combinação não couber em 1280×720, ajustar o enquadramento ou experimentar a guia como faixa abaixo das duas colunas. Essa alternativa é hipótese de composição, não uma troca automática.
- Manter a região narrada e a ordem de leitura/teclado coerentes. A Laura continua guia do roteiro, sem campo de conversa ou fala gerada.

### 4. Painel como dossiê do passo

- Organizar em sequência: título/contexto → acontecimento → assunto/estado → dados/limitação → evidências disponíveis.
- Adotar um fluxo principal de rolagem no painel. Evitar repetir a situação atual de assuntos e fontes em duas janelas pequenas roláveis ao mesmo tempo.
- Manter título e resumo do estado fáceis de localizar; a linha Ficha técnica continua inteira sem rolar quando aplicável. Os demais dados permanecem alcançáveis.
- Usar divisórias e tipografia para hierarquia, reservando cartões para agrupamentos reais. Evitar cada parágrafo em uma nova caixa.
- Começar com fontes na mesma leitura; avaliar abas apenas se a densidade justificar e sem esconder o resumo essencial ou tornar fontes difíceis de descobrir. Contagens futuras não podem aparecer nas abas.
- Preservar o visor de documentos existente na primeira reorganização. Transformá-lo em leitor embutido no painel é uma segunda decisão, com foco, Escape e retorno à origem definidos.

### 5. Avanço sempre identificável

O anexo não explicita onde ficam voltar, avançar e reiniciar. Reservar faixa de ações na base, dentro do layout e sem cobrir conteúdo. Avançar mantém o maior destaque; voltar próximo e reiniciar secundário. Não depender de clique na cena para conseguir terminar o caso. Guiado continua com avanço manual.

### 6. Variações pela tarefa

Na conta, a comparação e suas premissas precisam de área maior; proporção inicial sugerida de estudo: cerca de 35/65, com cena contextual menor e Laura preservada. Na conclusão, priorizar acesso à síntese dos quatro assuntos. O shell pode ser consistente sem reservar a mesma área ao campus em todos os passos. Nenhuma dessas proporções está validada até prototipar com o conteúdo real.

## Funcionalidades sugeridas no cabeçalho

| Elemento | Definição recomendada para discussão | Impacto |
|---|---|---|
| Guiado | Padrão de entrada, sequência manual, fala e destaque acompanhando o evento atual | Aproveita a jornada existente; definir como se apresenta a seleção |
| Explorar | Consultar assuntos e documentos disponíveis no instante atual; retornar ao guiado preservando o evento | Nova interação de interface. Se Lucas quiser saltar para qualquer evento, definir essa variante separadamente, com URL/histórico e projeção consistentes |
| Idioma | Usar idiomas reais, com tradução integral revisada de falas, estados, textos de interface e uma política explícita para documentos canônicos | O MVP atual possui catálogo PT-BR; não copiar o sistema bilingue da landing sem adaptar e aprovar o conteúdo |
| Claro/escuro | Preferência visual que mantém semântica e contexto | Os tokens existentes já incluem contexto escuro. Verificar sua aplicação em cartões, cena, estados, foco e documentos; não pressupor necessidade de novos tokens nem editar os protegidos |

Não apresentar controles decorativos ou inativos como se essas funcionalidades já existissem. Os rótulos “Explorar” e “Preferências” são propostas, sujeitos à aprovação de texto.

## Movimento e identidade

Trazer da landing os alinhamentos, IBM Plex, superfícies neutras, contraste grafite/íris e aprofundamento claro. A cena pode relacionar seleção e conteúdo por realce discreto. Valores mudam diretamente; câmera não se move automaticamente a cada frase; sem água correndo, tráfego, partículas ou loop decorativo. Redução de movimento apresenta o estado final imediatamente. Íris comunica ação/seleção; estado usa texto, ícone e cor semântica.

## Relação com a aplicação e o plano anterior

O pedido atual solicita avaliação e enriquecimento do layout. Ainda não aprova a execução integral das novas funcionalidades. Esta proposta amplia o RF-01 anterior e deve orientar seu replanejamento se aceita.

- `e2e/jornada.spec.ts` hoje protege guia à direita e palco não interativo, além da ordem de composição. Levar a guia para a esquerda e acrescentar pontos de consulta muda deliberadamente essas expectativas; prever sua atualização justificada no lote.
- Essas expectativas de composição são distintas das 12 aceitações de `e2e/aceitacao.spec.ts`, que permanecem preservadas. Não enfraquecer as aceitações para acomodar o desenho.
- `Jornada.tsx` e estilos fazem a composição; `Palco.tsx` recebe os controles da cena se aprovados; a projeção e as regras permanecem do domínio. Mudanças no hook de navegação exigem escopo explícito.
- A primeira entrega recomendada é a estrutura com conteúdo real, Laura na área da cena, leitura unificada e ações estáveis. Depois, pontos de consulta e modos; idioma e tema em lotes próprios conforme prioridade do Lucas.

Critério principal do futuro protótipo: em 1280×720, conseguir ler a fala e o estado atual, identificar fonte e avançar sem descobrir múltiplas rolagens pequenas, mantendo Ficha técnica inteira, foco visível e todos os dados acessíveis. Conferir também abertura, E00, E02, E08, E13/E13B, E14, conta, conclusão e diálogos nas demais resoluções e nos dois modos de movimento.

Esta rodada não executou build, novos testes ou novo C1: somente análise, comparação com evidência existente e documentação. O último C1 registrado continua sendo o do código anterior, sem validar esta proposta ainda não implementada.
