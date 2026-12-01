# Origem e decisões

## Materiais do projeto consultados

- `pactum_identidade-de-marca-e-visual_v1.md`: nome, frases, paleta e hierarquia; cópia em `references/identidade-aprovada-v1.md`.
- `logo.png`, `logo_variacoes_neutro.png`, `logo_variacoes_cor.png`: referências fornecidas no projeto e preservadas em `references/`.
- `pacto_direcao-de-design_e-benchmarks_v1.md`: campus, navegação, documentos, cartões e limites de interpretação; paleta antiga substituída pela identidade atual.
- `pacto_roteiro-mvp_consolidado_v2.md` e `pacto_documento-oficial-da-tese_2035_v4.md`: escopo e semântica do caso.
- `pacto_arquitetura-e-stack_definitiva_v2.md`: separação entre domínio, interface, replay e demonstração.

## Decisões desta entrega

- As escolhas visuais explicitamente aprovadas permanecem invariáveis.
- SVGs foram produzidos por vetorização do símbolo e composição de letras reais da IBM Plex Sans em curvas. Não há raster embutido.
- Pesos e entrelinhas vêm da escolha anterior. Medidas de proteção, mínimos, raios, controles, estados e movimento são especificações operacionais deste kit.
- Fluidez usa CSS/Web Animations, conservando a ausência de biblioteca obrigatória de movimento na arquitetura anterior.
- Referências raster são preservadas para comparação; vetorização e tipografia normalizada não representam um novo teste de marca com usuários.

## Fontes externas primárias

Consultadas em 30/11/2026:

- [IBM Design Language — Typeface](https://www.ibm.com/design/language/typography/typeface/): famílias, pesos e uso de Sans/Mono.
- [Repositório IBM Plex](https://github.com/IBM/plex): projeto tipográfico e distribuição oficial.
- [Google Fonts — IBM Plex Sans](https://github.com/google/fonts/tree/main/ofl/ibmplexsans): arquivo TTF utilizado nesta conversa e licença.
- [Google Fonts — IBM Plex Mono](https://github.com/google/fonts/tree/main/ofl/ibmplexmono): arquivo TTF utilizado e licença.
- [WCAG 2.2 — Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- [WCAG 2.2 — Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).
- [WCAG 2.2 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion): preferência de movimento no navegador.

Não há pesquisa nova de mercado, registro de marca, teste de usuários ou verificação do aplicativo completo nesta entrega. As verificações específicas do kit constam em `qa/VERIFICATION.md`.
