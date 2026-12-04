---
name: etapa-jornada
description: Procedimento para refinar UMA área da jornada do MVP Pactum (uma etapa, região ou componente de src/ui/, src/telas/ ou src/cena/) dentro de um lote de refino aprovado. Use quando a tarefa citar uma etapa, um cartão, o visor, a cena, os controles, o progresso ou a fala da analista.
---

# Refinar uma área da jornada

> Adaptada da skill `landing-section` da landing (pactum.ai, commit d26420a) pela ARQ-07. Na landing, a unidade de trabalho é a seção; no MVP, é a área da jornada atribuída no lote.

## Antes de escrever código

1. Leia o lote em `orquestracao/refino-frontend/lotes/<id>.md`: objetivo, arquivos exatos e critérios. Edite só os arquivos atribuídos a você.
2. Leia o item correspondente em `orquestracao/refino-frontend/direcao.md` e, no kit, `design/branding/SCREEN_BLUEPRINTS.md`, `COMPONENTS.md` e `ACCESSIBILITY.md`.
3. Veja como a área é montada hoje (`src/telas/Jornada.tsx`) e o que já existe em `src/ui/`. Reaproveite: não recrie botão, diálogo, região rolável (`useRegiaoRolavel`) nem formatação (`formatos.ts`).
4. Procure nos e2e (`e2e/*.spec.ts`) o que a área garante: nomes acessíveis, textos, ordem, visibilidade sem rolar. Mudar isso exige item explícito no lote.

## Estrutura

- Dados só da projeção (`projetar()` via `useJornada`) e de `src/gerado/`. **A apresentação não recalcula regra**: água, financeiro e prazos ficam em `src/dominio/`.
- Texto só de `src/textos/pt-BR.ts` (`textos.*`); nada escrito direto no JSX além de atributos técnicos.
- Primitivos: Base UI (`@base-ui/react`) e ícones `lucide-react` com `aria-hidden`, já instalados. Nenhuma outra família de componentes nem dependência nova.
- Estilos em `src/estilos/app.css` com tokens `--p-*`; nada de cor literal, `font-family` fora de `var(--p-font-*)` ou classes de cor do Tailwind. `app.css` é arquivo único: edite só os seletores da sua área e só se o lote atribuir o arquivo a você.
- Uma H1 por tela; regiões com nome acessível. A navegação por `?v=2.0&tela=…` e `?v=2.0&evento=…` vive em `src/telas/useJornada.ts`, que só muda com item explícito no lote.
- Larguras: 1280×720, 1440×900 e 1920×1080 (só computador, JORNADA-01), sem rolagem horizontal. O essencial da etapa fica visível sem rolar em 1280×720.

## Proibido

- Revelar informação futura: nenhum evento, documento, valor ou estado posterior ao instante do cenário (`$vazamento-temporal`). Disponibilidade vem antes da versão; não há relógio real.
- Mudar fatos: falas da analista, números, títulos e textos de documentos, nomes canônicos. Rótulos de interface só se o lote listar a mudança aprovada pelo Lucas.
- Animar dinheiro ou volume; íris indicando cumprimento; verde como "ok" da água.
- Imagens novas, ilustrações geradas, ícones decorativos sem função. A analista só com as poses do guia `design/personagens/analista/README.md`.
- Editar fora dos arquivos atribuídos, inclusive `src/dominio/`, `src/replay/`, `src/gerado/`, `src/estilos/tokens.css`, `design/`, `testes/`, `e2e/`, `ferramentas/` e configurações.

## Checklist de pronto

- [ ] Tipos, lint e Vitest limpos (`./ferramentas/setup/npm.ps1 run portao:rapido`).
- [ ] Movimento só pelos tokens e regras de `$motion-system`; redução de movimento conferida.
- [ ] Foco visível e ordem de Tab coerente em todo elemento interativo; Escape fecha diálogos e devolve o foco.
- [ ] e2e possivelmente afetados listados no relatório, para o `guardiao_e2e`.
- [ ] Relatório ao orquestrador: arquivos, o que foi feito, o que ficou de fora, o que depende de outro arquivo ou papel.
