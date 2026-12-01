# Critérios estáticos de composição

Referência adaptada; não contém comandos nem exige catálogo remoto. Os exemplos conceituais só valem quando a API correspondente já existir no projeto.

## Formulários

Associe cada controle a seu rótulo visível; mantenha descrição e erro associados ao controle. Preserve estados inválido, desabilitado e pendente com texto acessível. Layout não substitui semântica de formulário e agrupamento.

## Overlays e navegação

Mantenha gatilho, conteúdo, título e descrição na composição da API local. Abertura e fechamento devem preservar teclado e devolver foco ao elemento adequado. Não use um contêiner visual como botão ou link. Em Tabs, mantenha a associação dos gatilhos aos painéis e navegação pelo teclado.

## Dados, estados e estilo

Tabelas usam cabeçalhos e estrutura de tabela. Use tokens semânticos existentes e variantes locais para estados; uma cor isolada não comunica situação. Não substitua os números, as unidades ou a ausência recebidos do projetor. Ícones interativos precisam de nome acessível; ícones decorativos não duplicam a leitura.

## Movimento e componentes ausentes

Movimento funcional segue a regra Pactum de 150–250ms e fica desativado com preferência de movimento reduzido. Não acrescente animação de números, loops ou bibliotecas de movimento. Se faltar componente, documente requisito e alternativa dentro da Base UI instalada; não instale dependências nem importe exemplos de outra base.
