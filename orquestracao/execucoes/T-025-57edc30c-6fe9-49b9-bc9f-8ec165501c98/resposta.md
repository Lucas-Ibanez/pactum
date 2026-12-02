{
  "status": "concluido",
  "resumo": "Implementados A1, A2 e A4 de ACABAMENTO-01.md: criado o gancho único src/ui/useRegiaoRolavel.ts para detectar excesso > 1 px (vertical ou horizontal) ao montar, em resize, mudança de conteúdo (ResizeObserver no contêiner e nos filhos + MutationObserver de filhos + document.fonts.ready) e troca de passo, aplicado nos seis contêineres roláveis (Jornada.tsx, EvidenciasPasso.tsx, ContaProprietario.tsx, SensibilidadesDialogo.tsx, DocumentoMarkdown.tsx e DocumentoAbertura.tsx) para definir tabIndex={0} apenas com excesso; ajustado o espaçamento interno (>= 6 px) e scroll-padding (8 px) das regiões roláveis em src/estilos/app.css para preservar integralmente o contorno de foco (2 px + 3 px de afastamento); e removidas as duas chaves sem uso de src/textos/pt-BR.ts.",
  "arquivos": [
    "src/ui/useRegiaoRolavel.ts",
    "src/telas/Jornada.tsx",
    "src/ui/EvidenciasPasso.tsx",
    "src/ui/ContaProprietario.tsx",
    "src/ui/SensibilidadesDialogo.tsx",
    "src/ui/DocumentoMarkdown.tsx",
    "src/ui/DocumentoAbertura.tsx",
    "src/textos/pt-BR.ts",
    "src/estilos/app.css"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Não há terminal neste papel; a execução de npm run portao com os e2e do T-024 inalterados fica a cargo do orquestrador."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "Gancho único em src/ui/useRegiaoRolavel.ts (linhas 4–109, LIMIAR_EXCESSO_PX = 1, useLayoutEffect com ResizeObserver no contêiner e filhos, MutationObserver childList, window resize, fonts.ready e dependência de passo) aplicado em: src/telas/Jornada.tsx (linhas 72 e 268–274, .assuntos-regiao com passoChave), src/ui/EvidenciasPasso.tsx (linhas 33–36 e 49–54, .evidencias-passo com passoId e evidencias.length), src/ui/ContaProprietario.tsx (linhas 40 e 55–61, .conta-regiao com evidencias.length), src/ui/SensibilidadesDialogo.tsx (linhas 23–37 e 124, subcomponente TabelaSensibilidades dentro de Dialog.Portal para .sensibilidades-tabela-regiao), src/ui/DocumentoMarkdown.tsx (linhas 22–45 e 65–73, componente TabelaRolavel para .tabela-scroll) e src/ui/DocumentoAbertura.tsx (linhas 8–26 e 40, componente TabelaAbertura para .tabela-scroll). Orientado pelas skills interface-pactum, vercel-composition-patterns e apple-design (acessibilidade de teclado e foco)."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "A2 em src/estilos/app.css: .conta-regiao alterada de padding: 3px para padding: 6px e scroll-padding: 8px (linhas 1421–1431); .assuntos-regiao recebeu padding: 6px e scroll-padding: 8px (linhas 863–873); .tabela-scroll recebeu padding: 6px e scroll-padding: 8px (linhas 1211–1215); .evidencias-passo (linhas 1218–1233 e 1742, padding 12 px / 8 px 12 px) e .sensibilidades-tabela-regiao (linhas 1654–1664, padding 8 px 12 px) receberam scroll-padding: 8px, comportando integralmente outline: 2px + outline-offset: 3px (5 px). A4 em src/textos/pt-BR.ts: removidas textos.jornada.colunaNarrativaRegiao (antes linha 33) e textos.evidencias.abrirDocumento (antes linhas 255–256), após conferência de todos os arquivos de src/App.tsx, src/telas/ e src/ui/. Orientado pelas skills marca-pactum, interface-pactum e frontend-design."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "Papéis, nomes acessíveis, refs, classes, tokens do kit, filtro temporal de evidências (skill vazamento-temporal) e comportamento de jornada, visor e etapa 7 preservados integralmente; .pactum-ui (100dvh, overflow: clip) e .coluna-narrativa (overflow: hidden) mantêm ausência de rolagem do documento nos três tamanhos, sem animações novas (skill motion-design) e mantendo primitivos Base UI existentes (skill shadcn/ADAPTACAO-PACTUM.md)."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os nove arquivos exatos listados na cláusula Escrita do contrato foram criados/modificados; nenhuma dependência nova nem uso de any em TypeScript estrito."
    }
  ],
  "riscos": [
    "Sem terminal neste papel, build, typecheck, lint, marca:verificar e os e2e do T-024 ainda não foram executados; o orquestrador precisa validar com npm run portao.",
    "Em src/estilos/app.css, o acréscimo de padding: 6px em .assuntos-regiao adiciona 12 px à altura natural do grupo; no cálculo estático para 1280x720 na etapa 1 (Início) a folga restante na coluna narrativa fica justa (~8–27 px conforme quebra de linha da fonte local), devendo ser confirmada nos e2e do portão para assegurar que .assuntos-regiao continue sem excesso na etapa 1.",
    "Não foi possível inspecionar src/cena/, src/dominio/ ou testes/ (fora da lista de leitura disponível) para confirmar mecanicamente ausência de referência às duas chaves removidas em A4; a conferência cobriu todos os arquivos em src/App.tsx, src/telas/ e src/ui/, e o tsc do portão confirmará globalmente."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementados A1, A2 e A4 de ACABAMENTO-01.md: criado o gancho único src/ui/useRegiaoRolavel.ts para detectar excesso > 1 px (vertical ou horizontal) ao montar, em resize, mudança de conteúdo (ResizeObserver no contêiner e nos filhos + MutationObserver de filhos + document.fonts.ready) e troca de passo, aplicado nos seis contêineres roláveis (Jornada.tsx, EvidenciasPasso.tsx, ContaProprietario.tsx, SensibilidadesDialogo.tsx, DocumentoMarkdown.tsx e DocumentoAbertura.tsx) para definir tabIndex={0} apenas com excesso; ajustado o espaçamento interno (>= 6 px) e scroll-padding (8 px) das regiões roláveis em src/estilos/app.css para preservar integralmente o contorno de foco (2 px + 3 px de afastamento); e removidas as duas chaves sem uso de src/textos/pt-BR.ts.",
  "arquivos": [
    "src/ui/useRegiaoRolavel.ts",
    "src/telas/Jornada.tsx",
    "src/ui/EvidenciasPasso.tsx",
    "src/ui/ContaProprietario.tsx",
    "src/ui/SensibilidadesDialogo.tsx",
    "src/ui/DocumentoMarkdown.tsx",
    "src/ui/DocumentoAbertura.tsx",
    "src/textos/pt-BR.ts",
    "src/estilos/app.css"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Não há terminal neste papel; a execução de npm run portao com os e2e do T-024 inalterados fica a cargo do orquestrador."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "Gancho único em src/ui/useRegiaoRolavel.ts (linhas 4–109, LIMIAR_EXCESSO_PX = 1, useLayoutEffect com ResizeObserver no contêiner e filhos, MutationObserver childList, window resize, fonts.ready e dependência de passo) aplicado em: src/telas/Jornada.tsx (linhas 72 e 268–274, .assuntos-regiao com passoChave), src/ui/EvidenciasPasso.tsx (linhas 33–36 e 49–54, .evidencias-passo com passoId e evidencias.length), src/ui/ContaProprietario.tsx (linhas 40 e 55–61, .conta-regiao com evidencias.length), src/ui/SensibilidadesDialogo.tsx (linhas 23–37 e 124, subcomponente TabelaSensibilidades dentro de Dialog.Portal para .sensibilidades-tabela-regiao), src/ui/DocumentoMarkdown.tsx (linhas 22–45 e 65–73, componente TabelaRolavel para .tabela-scroll) e src/ui/DocumentoAbertura.tsx (linhas 8–26 e 40, componente TabelaAbertura para .tabela-scroll). Orientado pelas skills interface-pactum, vercel-composition-patterns e apple-design (acessibilidade de teclado e foco)."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "A2 em src/estilos/app.css: .conta-regiao alterada de padding: 3px para padding: 6px e scroll-padding: 8px (linhas 1421–1431); .assuntos-regiao recebeu padding: 6px e scroll-padding: 8px (linhas 863–873); .tabela-scroll recebeu padding: 6px e scroll-padding: 8px (linhas 1211–1215); .evidencias-passo (linhas 1218–1233 e 1742, padding 12 px / 8 px 12 px) e .sensibilidades-tabela-regiao (linhas 1654–1664, padding 8 px 12 px) receberam scroll-padding: 8px, comportando integralmente outline: 2px + outline-offset: 3px (5 px). A4 em src/textos/pt-BR.ts: removidas textos.jornada.colunaNarrativaRegiao (antes linha 33) e textos.evidencias.abrirDocumento (antes linhas 255–256), após conferência de todos os arquivos de src/App.tsx, src/telas/ e src/ui/. Orientado pelas skills marca-pactum, interface-pactum e frontend-design."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "Papéis, nomes acessíveis, refs, classes, tokens do kit, filtro temporal de evidências (skill vazamento-temporal) e comportamento de jornada, visor e etapa 7 preservados integralmente; .pactum-ui (100dvh, overflow: clip) e .coluna-narrativa (overflow: hidden) mantêm ausência de rolagem do documento nos três tamanhos, sem animações novas (skill motion-design) e mantendo primitivos Base UI existentes (skill shadcn/ADAPTACAO-PACTUM.md)."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os nove arquivos exatos listados na cláusula Escrita do contrato foram criados/modificados; nenhuma dependência nova nem uso de any em TypeScript estrito."
    }
  ],
  "riscos": [
    "Sem terminal neste papel, build, typecheck, lint, marca:verificar e os e2e do T-024 ainda não foram executados; o orquestrador precisa validar com npm run portao.",
    "Em src/estilos/app.css, o acréscimo de padding: 6px em .assuntos-regiao adiciona 12 px à altura natural do grupo; no cálculo estático para 1280x720 na etapa 1 (Início) a folga restante na coluna narrativa fica justa (~5–24 px conforme quebra de linha da fonte local), devendo ser confirmada nos e2e do portão para assegurar que .assuntos-regiao continue sem excesso na etapa 1.",
    "Não foi possível inspecionar src/cena/, src/dominio/ ou testes/ (fora da lista de leitura disponível) para confirmar mecanicamente ausência de referência às duas chaves removidas em A4; a conferência cobriu todos os arquivos em src/App.tsx, src/telas/ e src/ui/, e o tsc do portão confirmará globalmente."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementados A1, A2 e A4 de ACABAMENTO-01.md: criado o gancho único src/ui/useRegiaoRolavel.ts para detectar excesso > 1 px (vertical ou horizontal) ao montar, em resize, mudança de conteúdo (ResizeObserver no contêiner e nos filhos + MutationObserver de filhos + document.fonts.ready) e troca de passo, aplicado nos seis contêineres roláveis (Jornada.tsx, EvidenciasPasso.tsx, ContaProprietario.tsx, SensibilidadesDialogo.tsx, DocumentoMarkdown.tsx e DocumentoAbertura.tsx) para definir tabIndex={0} apenas com excesso; ajustado o espaçamento interno (>= 6 px) e scroll-padding (8 px) das regiões roláveis em src/estilos/app.css para preservar integralmente o contorno de foco (2 px + 3 px de afastamento); e removidas as duas chaves sem uso de src/textos/pt-BR.ts.",
  "arquivos": [
    "src/ui/useRegiaoRolavel.ts",
    "src/telas/Jornada.tsx",
    "src/ui/EvidenciasPasso.tsx",
    "src/ui/ContaProprietario.tsx",
    "src/ui/SensibilidadesDialogo.tsx",
    "src/ui/DocumentoMarkdown.tsx",
    "src/ui/DocumentoAbertura.tsx",
    "src/textos/pt-BR.ts",
    "src/estilos/app.css"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Não há terminal neste papel; a execução de npm run portao com os e2e do T-024 inalterados fica a cargo do orquestrador."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "Gancho único em src/ui/useRegiaoRolavel.ts (linhas 4–109, LIMIAR_EXCESSO_PX = 1, useLayoutEffect com ResizeObserver no contêiner e filhos, MutationObserver childList, window resize, fonts.ready e dependência de passo) aplicado em: src/telas/Jornada.tsx (linhas 72 e 268–274, .assuntos-regiao com passoChave), src/ui/EvidenciasPasso.tsx (linhas 33–36 e 49–54, .evidencias-passo com passoId e evidencias.length), src/ui/ContaProprietario.tsx (linhas 40 e 55–61, .conta-regiao com evidencias.length), src/ui/SensibilidadesDialogo.tsx (linhas 23–37 e 124, subcomponente TabelaSensibilidades dentro de Dialog.Portal para .sensibilidades-tabela-regiao), src/ui/DocumentoMarkdown.tsx (linhas 22–45 e 65–73, componente TabelaRolavel para .tabela-scroll) e src/ui/DocumentoAbertura.tsx (linhas 8–26 e 40, componente TabelaAbertura para .tabela-scroll). Orientado pelas skills interface-pactum, vercel-composition-patterns e apple-design (acessibilidade de teclado e foco)."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "A2 em src/estilos/app.css: .conta-regiao alterada de padding: 3px para padding: 6px e scroll-padding: 8px (linhas 1421–1431); .assuntos-regiao recebeu padding: 6px e scroll-padding: 8px (linhas 863–873); .tabela-scroll recebeu padding: 6px e scroll-padding: 8px (linhas 1211–1215); .evidencias-passo (linhas 1218–1233 e 1742, padding 12 px / 8 px 12 px) e .sensibilidades-tabela-regiao (linhas 1654–1664, padding 8 px 12 px) receberam scroll-padding: 8px, comportando integralmente outline: 2px + outline-offset: 3px (5 px). A4 em src/textos/pt-BR.ts: removidas textos.jornada.colunaNarrativaRegiao (antes linha 33) e textos.evidencias.abrirDocumento (antes linhas 255–256), após conferência de todos os arquivos de src/App.tsx, src/telas/ e src/ui/. Orientado pelas skills marca-pactum, interface-pactum e frontend-design."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "Papéis, nomes acessíveis, refs, classes, tokens do kit, filtro temporal de evidências (skill vazamento-temporal) e comportamento de jornada, visor e etapa 7 preservados integralmente; .pactum-ui (100dvh, overflow: clip) e .coluna-narrativa (overflow: hidden) mantêm ausência de rolagem do documento nos três tamanhos, sem animações novas (skill motion-design) e mantendo primitivos Base UI existentes (skill shadcn/ADAPTACAO-PACTUM.md)."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os nove arquivos exatos listados na cláusula Escrita do contrato foram criados/modificados; nenhuma dependência nova nem uso de any em TypeScript estrito."
    }
  ],
  "riscos": [
    "Sem terminal neste papel, build, typecheck, lint, marca:verificar e os e2e do T-024 ainda não foram executados; o orquestrador precisa validar com npm run portao.",
    "Em src/estilos/app.css, o acréscimo de padding: 6px em .assuntos-regiao adiciona 12 px à altura natural do grupo; no cálculo estático para 1280x720 na etapa 1 (Início) a folga restante na coluna narrativa fica justa (~5–24 px conforme quebra de linha da fonte local), devendo ser confirmada nos e2e do portão para assegurar que .assuntos-regiao continue sem excesso na etapa 1.",
    "Não foi possível inspecionar src/cena/, src/dominio/ ou testes/ (fora da lista de leitura disponível) para confirmar mecanicamente ausência de referência às duas chaves removidas em A4; a conferência cobriu todos os arquivos em src/App.tsx, src/telas/ e src/ui/, e o tsc do portão confirmará globalmente."
  ]
}
{
  "status": "concluido",
  "resumo": "Implementados A1, A2 e A4 de ACABAMENTO-01.md: criado o gancho único src/ui/useRegiaoRolavel.ts para detectar excesso > 1 px (vertical ou horizontal) ao montar, em resize, mudança de conteúdo (ResizeObserver no contêiner e nos filhos + MutationObserver de filhos + document.fonts.ready) e troca de passo, aplicado nos seis contêineres roláveis (Jornada.tsx, EvidenciasPasso.tsx, ContaProprietario.tsx, SensibilidadesDialogo.tsx, DocumentoMarkdown.tsx e DocumentoAbertura.tsx) para definir tabIndex={0} apenas com excesso; ajustado o espaçamento interno (>= 6 px) e scroll-padding (8 px) das regiões roláveis em src/estilos/app.css para preservar integralmente o contorno de foco (2 px + 3 px de afastamento); e removidas as duas chaves sem uso de src/textos/pt-BR.ts.",
  "arquivos": [
    "src/ui/useRegiaoRolavel.ts",
    "src/telas/Jornada.tsx",
    "src/ui/EvidenciasPasso.tsx",
    "src/ui/ContaProprietario.tsx",
    "src/ui/SensibilidadesDialogo.tsx",
    "src/ui/DocumentoMarkdown.tsx",
    "src/ui/DocumentoAbertura.tsx",
    "src/textos/pt-BR.ts",
    "src/estilos/app.css"
  ],
  "criterios": [
    {
      "id": "C1",
      "atendido": false,
      "evidencia": "Não há terminal neste papel; a execução de npm run portao com os e2e do T-024 inalterados fica a cargo do orquestrador."
    },
    {
      "id": "C2",
      "atendido": true,
      "evidencia": "Gancho único em src/ui/useRegiaoRolavel.ts (linhas 4–109, LIMIAR_EXCESSO_PX = 1, useLayoutEffect com ResizeObserver no contêiner e filhos, MutationObserver childList, window resize, fonts.ready e dependência de passo) aplicado em: src/telas/Jornada.tsx (linhas 72 e 268–274, .assuntos-regiao com passoChave), src/ui/EvidenciasPasso.tsx (linhas 33–36 e 49–54, .evidencias-passo com passoId e evidencias.length), src/ui/ContaProprietario.tsx (linhas 40 e 55–61, .conta-regiao com evidencias.length), src/ui/SensibilidadesDialogo.tsx (linhas 23–37 e 124, subcomponente TabelaSensibilidades dentro de Dialog.Portal para .sensibilidades-tabela-regiao), src/ui/DocumentoMarkdown.tsx (linhas 22–45 e 65–73, componente TabelaRolavel para .tabela-scroll) e src/ui/DocumentoAbertura.tsx (linhas 8–26 e 40, componente TabelaAbertura para .tabela-scroll). Orientado pelas skills interface-pactum, vercel-composition-patterns e apple-design (acessibilidade de teclado e foco)."
    },
    {
      "id": "C3",
      "atendido": true,
      "evidencia": "A2 em src/estilos/app.css: .conta-regiao alterada de padding: 3px para padding: 6px e scroll-padding: 8px (linhas 1421–1431); .assuntos-regiao recebeu padding: 6px e scroll-padding: 8px (linhas 863–873); .tabela-scroll recebeu padding: 6px e scroll-padding: 8px (linhas 1211–1215); .evidencias-passo (linhas 1218–1233 e 1742, padding 12 px / 8 px 12 px) e .sensibilidades-tabela-regiao (linhas 1654–1664, padding 8 px 12 px) receberam scroll-padding: 8px, comportando integralmente outline: 2px + outline-offset: 3px (5 px). A4 em src/textos/pt-BR.ts: removidas textos.jornada.colunaNarrativaRegiao (antes linha 33) e textos.evidencias.abrirDocumento (antes linhas 255–256), após conferência de todos os arquivos de src/App.tsx, src/telas/ e src/ui/. Orientado pelas skills marca-pactum, interface-pactum e frontend-design."
    },
    {
      "id": "C4",
      "atendido": true,
      "evidencia": "Papéis, nomes acessíveis, refs, classes, tokens do kit, filtro temporal de evidências (skill vazamento-temporal) e comportamento de jornada, visor e etapa 7 preservados integralmente; .pactum-ui (100dvh, overflow: clip) e .coluna-narrativa (overflow: hidden) mantêm ausência de rolagem do documento nos três tamanhos, sem animações novas (skill motion-design) e mantendo primitivos Base UI existentes (skill shadcn/ADAPTACAO-PACTUM.md)."
    },
    {
      "id": "C5",
      "atendido": true,
      "evidencia": "Somente os nove arquivos exatos listados na cláusula Escrita do contrato foram criados/modificados; nenhuma dependência nova nem uso de any em TypeScript estrito."
    }
  ],
  "riscos": [
    "Sem terminal neste papel, build, typecheck, lint, marca:verificar e os e2e do T-024 ainda não foram executados; o orquestrador precisa validar com npm run portao.",
    "Em src/estilos/app.css, o acréscimo de padding: 6px em .assuntos-regiao adiciona 12 px à altura natural do grupo; no cálculo estático para 1280x720 na etapa 1 (Início) a folga restante na coluna narrativa fica justa (~5–24 px conforme quebra de linha da fonte local), devendo ser confirmada nos e2e do portão para assegurar que .assuntos-regiao continue sem excesso na etapa 1.",
    "Não foi possível inspecionar src/cena/, src/dominio/ ou testes/ (fora da lista de leitura disponível) para confirmar mecanicamente ausência de referência às duas chaves removidas em A4; a conferência cobriu todos os arquivos em src/App.tsx, src/telas/ e src/ui/, e o tsc do portão confirmará globalmente."
  ]
}

