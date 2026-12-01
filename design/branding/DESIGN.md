# Pactum — direção de design

## 1. A marca e a tarefa

**Pactum** acompanha compromissos da infraestrutura de IA com os lugares que a recebem. Conecta obrigação, evidência, responsável e encaminhamento durante a operação e as mudanças do empreendimento.

**Compromissos em operação.**

**Clareza para acompanhar. Evidência para agir.**

Pergunta central da interface: **O que este campus prometeu, o que conseguimos comprovar e quem pode agir agora?**

O produto é uma ferramenta de trabalho B2B com prestação de contas examinável. A ilustração situa o empreendimento; documentos e regras sustentam as conclusões.

## 2. Prioridade das fontes

1. Instruções atuais do usuário e identidade escolhida nesta conversa.
2. Dados, regras, competências e cronologia dos documentos canônicos do MVP.
3. Este kit para marca, componentes e comportamento visual.
4. Pranchas PNG como referência visual; nunca como fonte de números, tipografia precisa ou regras de negócio.

A identidade Grafite + Íris substitui o verde/marfim do estudo inicial. O nome Pactum substitui Pacto nos novos textos de interface. IDs antigos de dados, nomes de arquivo e registros históricos não precisam ser renomeados para atender ao branding.

## 3. Princípios

### Clareza antes de densidade

Apresentar primeiro o compromisso, a condição dos dados e a próxima ação. Manter origem, período, competência e histórico acessíveis sem exigir leitura integral de documentos.

### Minimalismo técnico

Alinhamentos fortes, poucos níveis de superfície, bastante respiro e tipografia funcional. Grade de 8 px com meios passos de 4 px. Ícones lineares com rótulos nas ações importantes. Uma ação primária por contexto.

### Futurismo sóbrio

Íris profunda, lilás mineral, superfícies limpas e movimento de foco. A precisão da apresentação cria a atmosfera tecnológica. Dados permanecem diretamente legíveis; não aplicar HUD, neon, vidro ou brilho às superfícies de leitura.

### Confiança examinável

Fonte, versão, período e limitações fazem parte da informação. “Preparado por IA” e “revisado” são propriedades explícitas, não cores decorativas. Segurança de dados não é comprovada por um cadeado na tela.

### Movimento com função

Transições explicam abertura, seleção e mudança de contexto. Conteúdo aparece diretamente quando a preferência é por redução de movimento. Números mudam de estado sem percorrer valores intermediários.

## 4. Identidade invariável

| Elemento | Definição |
|---|---|
| Nome | Pactum |
| Slogan | Compromissos em operação. |
| Assinatura | Clareza para acompanhar. Evidência para agir. |
| Símbolo | Duas peças com contornos arredondados e encaixe central curvo |
| Principal no produto | `assets/logos/svg/pactum-horizontal-reverse.svg` no cabeçalho grafite |
| Principal em superfície clara | `assets/logos/svg/pactum-horizontal-color.svg` |
| Fonte de leitura | IBM Plex Sans |
| Referências curtas | IBM Plex Mono |
| Paleta | Grafite + Íris; preto e branco para aplicações neutras |

Os SVGs têm fundo transparente e letras em curvas. Escolher a versão apropriada para o fundo; nunca aplicar filtros que alterem o desenho ou a cor.

## 5. Estrutura da aplicação

### Cabeçalho

Altura de referência 72 px no desktop e conteúdo adaptável no celular. Marca horizontal sem slogan; contexto Campus Horizonte; navegação; posição do cenário. Cabeçalho em grafite. A marca não compete em tamanho com o título da tarefa.

### Conteúdo

Largura máxima de leitura operacional de 1440 px, margens externas de 32 px no desktop, 24 px no tablet e 16 px no celular. Documentos com coluna de 65–75 caracteres. Grids com `minmax(0, 1fr)` e `min-width: 0` para evitar estouro.

### Visão geral

Uma cena isométrica estática e dois cartões de obrigações. No desktop, cena em cerca de 55–60% da área e painel de atenção no restante. A proporção se ajusta ao texto e não constitui regra rígida.

No celular, cartões e próximos passos precedem a cena, que pode ser recolhida. Há acesso por lista a tudo que é selecionável no campus. Não esconder evidências essenciais em hover.

### Detalhe

O mesmo padrão responde a: compromisso → regra → evidência → resultado delimitado → encaminhamento → histórico. A abertura do detalhe preserva orientação; pode usar painel lateral no desktop e região de conteúdo dedicada no celular. O uso de um painel não transforma a ação em modal automaticamente.

### História

Cinco capítulos: Evidência incompleta, Registro recebido, Revisão, Garantia e Continuidade. O controle principal é **Avançar história**. Os 16 eventos são fornecidos pelo domínio e não se confundem com os cinco capítulos visuais.

## 6. Densidade e acabamento

- Corpo 16/24 px. Tabelas 14/20 px. Metadados de 12/18 px somente para informação secundária.
- Indicadores com valor 32/40 px e contexto próximo. Evitar uma faixa de KPIs sem relação com a tarefa.
- Cartões com raio 8 px, borda decorativa discreta e preenchimento branco. Sombras reservadas a menus e superfícies sobrepostas.
- Controles com raio 6 px; alvos de toque de 44 px como meta do kit.
- Estados usam rótulo e ícone, com cor de apoio. Íris sinaliza ação/seleção, não cumprimento.
- Listas e tabelas usam divisórias horizontais. Evitar colocar cada linha dentro de outro cartão.
- Labels claros; abreviações acompanhadas de unidade e referência quando necessário.

## 7. Contrato de conteúdo

A abertura E00 é sintética: novembro de 2035; posição 03/12/2035 às 09h em Nova York; 29/30 dias; 12.420 m³ observados; total completo desconhecido; US$ 350 mil de US$ 500 mil recebidos; 70%; US$ 150 mil devidos. Os valores monetários usam a base constante de 2026 descrita nos documentos.

O futuro não aparece em cartão, tooltip, texto alternativo, histórico visível, resumo de IA ou animação antes do evento correspondente. Pedido, aceite, honra, conciliação e crédito não se fundem em “recebido”.

O kit não contém todos os dados para calcular o replay. Consulte `CONTENT.md`.

## 8. Ilustração e ícones

Campus isométrico em SVG, câmera fixa, três volumes industriais, acesso, ligação de água da rede UM-01 e contexto residencial esquemático. Dois pontos de entrada: UM-01 e Acordo. O aporte também permanece acessível por cartão.

Não desenhar captação em rio, lago, sensor conectado ou benefício individual que não exista no caso. Casas e árvores são contexto, não evidência de impacto.

Usar a família de ícones do projeto. Se não houver família escolhida, Lucide linear é uma especificação operacional possível; verificar sua distribuição ao instalar. Não adicionar uma segunda biblioteca de ícones. Marca não deve ser reconstruída com ícones.

## 9. Critério de conclusão visual

- [ ] Identidade e textos conferidos com o kit.
- [ ] Layout útil em 360, 768 e 1440 px; sem perda de ação essencial a 320 px.
- [ ] Fonte local realmente carregada; sem peso sintetizado.
- [ ] Navegação por teclado e foco legível.
- [ ] Estados vazios, ausentes, carregando, erro, revisão e confirmação distintos.
- [ ] Movimento reduzido respeitado; nenhum contador fictício ou loop decorativo.
- [ ] E00 correto e demais estados derivados do motor canônico.
- [ ] Documentos legíveis e equivalência de acesso ao campus por lista.

Este kit fixa uma base de implementação. Compreensão por leitores e experiência completa do frontend ainda precisam ser verificadas no produto construído.
