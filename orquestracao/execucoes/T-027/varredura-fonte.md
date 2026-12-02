# VARREDURA-FONTE — trecho de orquestracao/escaladas.md

Cópia literal da linha da escalada, anexada ao T-027 porque escaladas.md fica fora da área de anexos.

# Escaladas específicas

| VARREDURA-FONTE / ferramenta | `ferramentas/varredura.ts` acusa `font-family: var(--p-font-…)` com espaço depois dos dois-pontos como "Fonte fora da camada gerada": o `\s*` antes do lookahead recua. Achado no T-008 ciclo 1 (retorno-ciclo1.md); contornado escrevendo sem espaço | Tarefa de plataforma: trocar por `/font-family\s*:(?!\s*var\(--p-font-)/` com teste de regressão; decisão e autorização do Lucas |
