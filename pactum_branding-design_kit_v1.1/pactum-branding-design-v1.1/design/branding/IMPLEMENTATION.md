# Integração ao frontend

## Arquitetura

O kit não é um scaffold de aplicação e não altera as versões escolhidas no projeto. Aplicar a marca à base React + TypeScript + Vite, aproveitando Tailwind e os componentes locais Base UI/shadcn quando presentes. Não adicionar backend, banco, autenticação, 3D ou biblioteca de animação por consequência deste pacote.

## Recursos estáticos

Uma integração simples preserva a árvore de caminhos:

1. Copiar `assets/`, `tokens/` e `styles/` para `public/branding/`.
2. No HTML da aplicação, carregar `/branding/styles/pactum.css`, ou importar o equivalente pelo pipeline CSS existente.
3. Usar `/branding/assets/logos/svg/pactum-horizontal-reverse.svg` no cabeçalho grafite.
4. Aplicar `.pactum-ui` no contêiner da aplicação; o corpo de leitura usa o tema claro.
5. Regiões institucionais escuras usam `data-pactum-theme="dark"`.

```html
<link rel="stylesheet" href="/branding/styles/pactum.css">
<div class="pactum-ui">
  <header data-pactum-theme="dark" style="background:var(--p-canvas)">
    <a href="/" aria-label="Pactum — Visão geral">
      <img src="/branding/assets/logos/svg/pactum-horizontal-reverse.svg"
           width="180" alt="" style="height:auto">
    </a>
  </header>
</div>
```

Em produção, copiar somente os recursos utilizados: fontes WOFF2 e SVGs selecionados. Fontes TTF de origem, pranchas PNG, QA e galeria podem permanecer no repositório de design, sem entrar no bundle da aplicação.

Se o aplicativo usa caminho-base diferente de `/`, adaptar as URLs ao mecanismo de base pública já adotado. O exemplo React aceita `assetBase` para isso; não duplicar barras ao montar caminhos.

## Tailwind

`styles/tailwind-v4.theme.css` é uma ponte opcional com `@theme inline`. Importar pelo compilador Tailwind, depois de carregar os tokens no projeto; não servir essa folha isoladamente ao navegador como substituta do build.

Se já existe configuração shadcn, mapear seus papéis para os mesmos tokens. Não manter duas paletas conflitantes. O CSS de referência do kit é opcional quando os componentes existentes já cobrem comportamento e estilos.

## Componentes de marca

- `examples/PactumLogo.tsx`: consumo de SVG externo com variante e esquema explícitos.
- `examples/PactumMark.tsx`: símbolo inline em `currentColor`, útil para contextos controlados.

SVGs externos com `currentColor` não herdam a cor do pai; para `<img>`, escolher `color`, `reverse`, `black` ou `white`. Todos os SVGs possuem nomes e viewBox; suas letras são paths e não dependem de carregar uma fonte.

## Estado e dados

Criar um adaptador de UI para o motor canônico. Seleção, painel aberto e navegação são estado de interface; cumprimento, recebimento, prazos e competência pertencem ao domínio.

Não usar o fixture da galeria como implementação dos 16 eventos. Não reordenar eventos por ID nem usar o relógio real para fazer a história avançar. A ausência dos dados completos não impede montar componentes, mas impede afirmar que o replay foi implementado corretamente.

## Desempenho

Fontes locais e SVGs evitam chamadas externas para a identidade. O símbolo isolado é leve; usar o lockup necessário em vez de carregar todas as 40 variantes. Renderizar documentos e detalhes sob demanda. O motor aplica a mudança de estado antes do efeito visual.

A arquitetura anterior tem meta de JS compacta; este kit não verifica o bundle do aplicativo. Medir no build real e conservar dependências já justificadas. Animações usam propriedades baratas e presets de `MOTION.md`.

## Ordem recomendada

Tokens/fontes → marca/cabeçalho → estrutura responsiva → cartões E00 → detalhe/documentos → integração do replay → estados e acessibilidade → movimento → verificação final.
