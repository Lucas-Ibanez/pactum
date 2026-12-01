{
  "veredito": "APROVADO",
  "resumo": "Julgamento independente do ciclo de correção 2 de T-001 (contrato T-001-J2; execução do implementador T-001-92274547-a611-4e93-ac28-ccd4547638f6; candidato commit cea1735fa00a56ddbabf99019b11563a25ecf3d2; patch sha256 8eea26786583237fe8e4622d234665e41f81f87d8d3ff8afba3d26ee216c58a3; src/dominio/tipos.ts sha256 61514e494752273e2b77e8c8362502216ed338ca3f38a670e73edeb2e3011903; modelo pedido e observado gemini-4-neon-high; esforço pedido high, observado nao_exposto_pela_CLI em resultado.json:14-15, portanto não comprovado pela CLI). Todos os critérios C1 a C5 foram atendidos sem achado bloqueante nem achado importante pendente. As correções (a)-(e) do ciclo 2 e todos os achados importantes e menores do julgamento anterior (T-001-J-4b9c951f) foram integralmente resolvidos: (a) ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa removidos; (b) todos os literais não presentes literalmente nas fontes foram isolados em tipos com sufixo Proposto/Proposta e comentário padronizado ('código proposto; não consta das fontes; conceito em <arquivo §>'), ClassificacaoBlocoAgua foi separada em StatusAguaCanonico | ClassificacaoBlocoAguaProposta, e todos os literais propostos remanescentes foram listados em resultado.json:159-173; (c) InstanteEvento, InstanteConhecimento e InstanteDisponibilidade passaram a ser distintos em compilação por marca de tipo (readonly __tempo) sem runtime, com notas sobre recorded_at nos comentários e em resultado.json:158; (d) EstadoCasoProjetado foi removido; (e) ApuracaoBlocoAgua.volumeCompleto passou a usar VolumeBlocoAgua, o comentário de BaseMonetaria foi corrigido para economia_tres_anos.csv, DefinicaoPrazo aceita DefinicaoPrazoDataFixa (vencimento do aporte F1) e DefinicaoPrazoDiasUteis, e BoletimAlerta não restringe base quando comprovado for false. Todos os literais canônicos não marcados como Proposto/Proposta foram conferidos diretamente nas fontes reais e existem literalmente na ordem canônica. Não surgiram fórmulas, código de runtime, imports, React, ausência tratada como zero, alteração das linhas 1-60 nem regressões. Restam apenas 3 achados menores de consistência de tipagem que não bloqueiam a aprovação; a aprovação R3 e a integração cabem ao responsável humano.",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L2-166): codigo 0, runtimeAprovado true, commit cea1735fa00a56ddbabf99019b11563a25ecf3d2 (candidato do ciclo 2 com o patch aplicado), com todos os 14 passos em codigo 0 (integridade, skills, agentes, tokens, dados, typecheck, lint, test 5/5, varredura, vite, orcamento 91563 bytes gzip, marca, e2e 6/6 e guardas 47/47). Ressalva informativa: o registro do portão vincula pelo commit e não repete o sha256 individual de src/dominio/tipos.ts."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cita campos reais e unidades sem fórmulas após a remoção de ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa (candidato.patch L170-178, L194; tipos.ts L348-357). Dinheiro em Centavos inteiros (ValorMonetario L224-228, MarcoFinanceiro L394-407, EstadoFinanceiro L455-467), volume em M3 inteiros com unidade 'm3' (MedidaVolume L231-234, VolumePresente L246-250), ausência explícita distinta de zero (ValorAusente L240-243, VolumeDiario L253, VolumeBlocoAgua L256, MedicaoObservavel L259, TotalMensalAgua L262-276), BaseMonetaria corrigida para dados/canonico/dados/economia_tres_anos.csv:2-4 (L78-79), BoletimAlerta discriminado por comprovado sem restringir base quando false (L285-299) e DefinicaoPrazo aceitando DefinicaoPrazoDataFixa (dados/canonico/dados/obrigacoes_resumo.json:10) e DefinicaoPrazoDiasUteis (L488-514)."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L1-587) e candidato.patch (L1-390): contêm exclusivamente comentários e declarações export type / export interface; zero imports, zero React, zero funções, constantes, enums ou código de runtime. As marcas de tipo em InstanteEvento (L189), InstanteConhecimento (L192) e InstanteDisponibilidade (L195) são puramente estáticas. Confirmado por typecheck (codigo 0) e varredura (codigo 0) em BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L68-76, L101-109)."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cada distinção temporal (L188-218, com marcas de tipo nominais e nota de recorded_at), financeira (L372-467, incluindo marcos E13 L410-420 e E13B L423-433), de prazo (L469-521) e de eixo separado (L278-370, L523-587, incluindo marco E14 L570-577) tem fonte identificada em comentário e EstadoCasoProjetado foi removido (candidato.patch L378-389). Conferência independente nas fontes reais confirmou literalmente todos os literais não marcados como Proposto/Proposta: 'America/New_York' (cenario.json:13), 'UM-01' e 'm3' (leituras_completas.csv:2-31), 'USD' (cenario.json:14), 'constant_2026' (economia_tres_anos.csv:2-4), AtorId (cenario.json:16-27 e atores.csv:2-11), AcaoId (cenario.json:28-88 e permissoes.csv:2-22), EventoId E00..E13->E13B->E14 (eventos.json:3-160), 'ANT-REC350' (lancamentos_consolidados.csv:2), DocumentoId 23 IDs na ordem do manifesto (documentos_manifesto.json:3-201), ObrigacaoId (obrigacoes_resumo.json:6,15,29,41), CenaId (cenario.json:106-163), ChaveMonetaria preservando ids pacto (cenario.json:95-105), 'express_synthetic_contract' (cenario.json:93), StatusAguaCanonico (guia_de_dados.md:62-64 e eventos_consolidados.csv:2-17), EscopoFinanceiro (obrigacoes_resumo.json:6,15), TipoLancamentoFinanceiro (lancamentos_consolidados.csv:2-6), '17:00:00' (obrigacoes_resumo.json:10,13,25), ProcedimentoHidricoCanonico e EstadoTransicaoCanonico (eventos_consolidados.csv:2-17). Todos os códigos propostos estão isolados em tipos *Proposto/*Proposta com o comentário padrão e listados em resultado.json:158-173."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": "candidato.patch (L1-5: altera exclusivamente src/dominio/tipos.ts, primeiro hunk a partir de L75), resultado.json (L103-119: diff lista apenas src/dominio/tipos.ts, raizIntacta true, baseIntacta true, ferramentasNegadas []) e src/dominio/tipos.ts (L1-60: os 9 tipos originais Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote permanecem integralmente intactos e compatíveis com src/gerado/pacote.ts:2)."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L419, L432 e L575 (MarcoHonraGarantiaE13, MarcoCreditoConfirmadoE13B e MarcoVendaAnunciadaE14) vs. L205-206 (DimensoesTempo): os três marcos tipam o campo conhecidoEm como InstanteEvento (__tempo: 'evento'), enquanto DimensoesTempo separa instanteEvento: InstanteEvento de conhecidoEm: InstanteConhecimento (__tempo: 'conhecimento'). Embora nos eventos canônicos ambos derivem do mesmo recorded_at, a assimetria de nomenclatura entre campo e marca de tipo pode causar atrito menor na implementação da borda de entrada."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L240-276 (ValorAusente, VolumePresente, MedicaoObservavel e TotalMensalAgua): os discriminadores estruturais 'ausente', 'presente' e 'completo' não constam como códigos literais nos dados canônicos e permanecem em tipos sem o sufixo Proposto no identificador. Como são tags estruturais de união discriminada, foram explicitamente documentados como propostos nos comentários (L239, L245, L258, L261) e listados em resultado.json:161, não gerando risco de confusão sobre a origem canônica."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L253/L256 (VolumeDiario e VolumeBlocoAgua) e L488-514 (DefinicaoPrazoDataFixa/DefinicaoPrazoDiasUteis): VolumeBlocoAgua e VolumeDiario compartilham exatamente a mesma estrutura (VolumePresente | ValorAusente) sem marca nominal distinta; e ambas as variantes de DefinicaoPrazo aceitam qualquer valor de TipoPrazoProposto sem amarrar 'vencimento_aporte' à variante de data fixa. Ademais, SituacaoVisibilidadeProposta (L221), ResultadoIdempotenciaProposto (L388) e ConsequenciaHidricaPermitidaProposta (L552) permanecem exportados para consumo futuro do oráculo/motor sem referência interna após a remoção de EstadoCasoProjetado."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Julgamento independente do ciclo de correção 2 de T-001 (contrato T-001-J2; execução do implementador T-001-92274547-a611-4e93-ac28-ccd4547638f6; candidato commit cea1735fa00a56ddbabf99019b11563a25ecf3d2; patch sha256 8eea26786583237fe8e4622d234665e41f81f87d8d3ff8afba3d26ee216c58a3; src/dominio/tipos.ts sha256 61514e494752273e2b77e8c8362502216ed338ca3f38a670e73edeb2e3011903; modelo pedido e observado gemini-4-neon-high; esforço pedido high, observado nao_exposto_pela_CLI em resultado.json:14-15, portanto não comprovado pela CLI). Todos os critérios C1 a C5 foram atendidos sem achado bloqueante nem achado importante pendente. As correções (a)-(e) do ciclo 2 e todos os achados importantes e menores do julgamento anterior (T-001-J-4b9c951f) foram integralmente resolvidos: (a) ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa removidos; (b) todos os literais não presentes literalmente nas fontes foram isolados em tipos com sufixo Proposto/Proposta e comentário padronizado ('código proposto; não consta das fontes; conceito em <arquivo §>'), ClassificacaoBlocoAgua foi separada em StatusAguaCanonico | ClassificacaoBlocoAguaProposta, e todos os literais propostos remanescentes foram listados em resultado.json:159-173; (c) InstanteEvento, InstanteConhecimento e InstanteDisponibilidade passaram a ser distintos em compilação por marca de tipo (readonly __tempo) sem runtime, com notas sobre recorded_at nos comentários e em resultado.json:158; (d) EstadoCasoProjetado foi removido; (e) ApuracaoBlocoAgua.volumeCompleto passou a usar VolumeBlocoAgua, o comentário de BaseMonetaria foi corrigido para economia_tres_anos.csv, DefinicaoPrazo aceita DefinicaoPrazoDataFixa (vencimento do aporte F1) e DefinicaoPrazoDiasUteis, e BoletimAlerta não restringe base quando comprovado for false. Todos os literais canônicos não marcados como Proposto/Proposta foram conferidos diretamente nas fontes reais e existem literalmente na ordem canônica. Não surgiram fórmulas, código de runtime, imports, React, ausência tratada como zero, alteração das linhas 1-60 nem regressões. Restam apenas 3 achados menores de consistência de tipagem que não bloqueiam a aprovação; a aprovação R3 e a integração cabem ao responsável humano.",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L2-166): codigo 0, runtimeAprovado true, commit cea1735fa00a56ddbabf99019b11563a25ecf3d2 (candidato do ciclo 2 com o patch aplicado), com todos os 14 passos em codigo 0 (integridade, skills, agentes, tokens, dados, typecheck, lint, test 5/5, varredura, vite, orcamento 91563 bytes gzip, marca, e2e 6/6 e guardas 47/47). Ressalva informativa: o registro do portão vincula pelo commit e não repete o sha256 individual de src/dominio/tipos.ts."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cita campos reais e unidades sem fórmulas após a remoção de ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa (candidato.patch L170-178, L194; tipos.ts L348-357). Dinheiro em Centavos inteiros (ValorMonetario L224-228, MarcoFinanceiro L394-407, EstadoFinanceiro L455-467), volume em M3 inteiros com unidade 'm3' (MedidaVolume L231-234, VolumePresente L246-250), ausência explícita distinta de zero (ValorAusente L240-243, VolumeDiario L253, VolumeBlocoAgua L256, MedicaoObservavel L259, TotalMensalAgua L262-276), BaseMonetaria corrigida para dados/canonico/dados/economia_tres_anos.csv:2-4 (L78-79), BoletimAlerta discriminado por comprovado sem restringir base quando false (L285-299) e DefinicaoPrazo aceitando DefinicaoPrazoDataFixa (dados/canonico/dados/obrigacoes_resumo.json:10) e DefinicaoPrazoDiasUteis (L488-514)."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L1-587) e candidato.patch (L1-390): contêm exclusivamente comentários e declarações export type / export interface; zero imports, zero React, zero funções, constantes, enums ou código de runtime. As marcas de tipo em InstanteEvento (L189), InstanteConhecimento (L192) e InstanteDisponibilidade (L195) são puramente estáticas. Confirmado por typecheck (codigo 0) e varredura (codigo 0) em BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L68-76, L101-109)."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cada distinção temporal (L188-218, com marcas de tipo nominais e nota de recorded_at), financeira (L372-467, incluindo marcos E13 L410-420 e E13B L423-433), de prazo (L469-521) e de eixo separado (L278-370, L523-587, incluindo marco E14 L570-577) tem fonte identificada em comentário e EstadoCasoProjetado foi removido (candidato.patch L378-389). Conferência independente nas fontes reais confirmou literalmente todos os literais não marcados como Proposto/Proposta: 'America/New_York' (cenario.json:13), 'UM-01' e 'm3' (leituras_completas.csv:2-31), 'USD' (cenario.json:14), 'constant_2026' (economia_tres_anos.csv:2-4), AtorId (cenario.json:16-27 e atores.csv:2-11), AcaoId (cenario.json:28-88 e permissoes.csv:2-22), EventoId E00..E13->E13B->E14 (eventos.json:3-160), 'ANT-REC350' (lancamentos_consolidados.csv:2), DocumentoId 23 IDs na ordem do manifesto (documentos_manifesto.json:3-201), ObrigacaoId (obrigacoes_resumo.json:6,15,29,41), CenaId (cenario.json:106-163), ChaveMonetaria preservando ids pacto (cenario.json:95-105), 'express_synthetic_contract' (cenario.json:93), StatusAguaCanonico (guia_de_dados.md:62-64 e eventos_consolidados.csv:2-17), EscopoFinanceiro (obrigacoes_resumo.json:6,15), TipoLancamentoFinanceiro (lancamentos_consolidados.csv:2-6), '17:00:00' (obrigacoes_resumo.json:10,13,25), ProcedimentoHidricoCanonico e EstadoTransicaoCanonico (eventos_consolidados.csv:2-17). Todos os códigos propostos estão isolados em tipos *Proposto/*Proposta com o comentário padrão e listados em resultado.json:158-173."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": "candidato.patch (L1-5: altera exclusivamente src/dominio/tipos.ts, primeiro hunk a partir de L75), resultado.json (L103-119: diff lista apenas src/dominio/tipos.ts, raizIntacta true, baseIntacta true, ferramentasNegadas []) e src/dominio/tipos.ts (L1-60: os 9 tipos originais Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote permanecem integralmente intactos e compatíveis com src/gerado/pacote.ts:2)."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L419, L432 e L575 (MarcoHonraGarantiaE13, MarcoCreditoConfirmadoE13B e MarcoVendaAnunciadaE14) vs. L205-206 (DimensoesTempo): os três marcos tipam o campo conhecidoEm como InstanteEvento (__tempo: 'evento'), enquanto DimensoesTempo separa instanteEvento: InstanteEvento de conhecidoEm: InstanteConhecimento (__tempo: 'conhecimento'). Embora nos eventos canônicos ambos derivem do mesmo recorded_at, a assimetria de nomenclatura entre campo e marca de tipo pode causar atrito menor na implementação da borda de entrada."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L240-276 (ValorAusente, VolumePresente, MedicaoObservavel e TotalMensalAgua): os discriminadores estruturais 'ausente', 'presente' e 'completo' não constam como códigos literais nos dados canônicos e permanecem em tipos sem o sufixo Proposto no identificador. Como são tags estruturais de união discriminada, foram explicitamente documentados como propostos nos comentários (L239, L245, L258, L261) e listados em resultado.json:161, não gerando risco de confusão sobre a origem canônica."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L253/L256 (VolumeDiario e VolumeBlocoAgua) e L488-514 (DefinicaoPrazoDataFixa/DefinicaoPrazoDiasUteis): VolumeBlocoAgua e VolumeDiario compartilham exatamente a mesma estrutura (VolumePresente | ValorAusente) sem marca nominal distinta; e ambas as variantes de DefinicaoPrazo aceitam qualquer valor de TipoPrazoProposto sem amarrar 'vencimento_aporte' à variante de data fixa. Ademais, SituacaoVisibilidadeProposta (L221), ResultadoIdempotenciaProposto (L388) e ConsequenciaHidricaPermitidaProposta (L552) permanecem exportados para consumo futuro do oráculo/motor sem referência interna após a remoção de EstadoCasoProjetado."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Julgamento independente do ciclo de correção 2 de T-001 (contrato T-001-J2; execução do implementador T-001-92274547-a611-4e93-ac28-ccd4547638f6; candidato commit cea1735fa00a56ddbabf99019b11563a25ecf3d2; patch sha256 8eea26786583237fe8e4622d234665e41f81f87d8d3ff8afba3d26ee216c58a3; src/dominio/tipos.ts sha256 61514e494752273e2b77e8c8362502216ed338ca3f38a670e73edeb2e3011903; modelo pedido e observado gemini-4-neon-high; esforço pedido high, observado nao_exposto_pela_CLI em resultado.json:14-15, portanto não comprovado pela CLI). Todos os critérios C1 a C5 foram atendidos sem achado bloqueante nem achado importante pendente. As correções (a)-(e) do ciclo 2 e todos os achados importantes e menores do julgamento anterior (T-001-J-4b9c951f) foram integralmente resolvidos: (a) ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa removidos; (b) todos os literais não presentes literalmente nas fontes foram isolados em tipos com sufixo Proposto/Proposta e comentário padronizado ('código proposto; não consta das fontes; conceito em <arquivo §>'), ClassificacaoBlocoAgua foi separada em StatusAguaCanonico | ClassificacaoBlocoAguaProposta, e todos os literais propostos remanescentes foram listados em resultado.json:159-173; (c) InstanteEvento, InstanteConhecimento e InstanteDisponibilidade passaram a ser distintos em compilação por marca de tipo (readonly __tempo) sem runtime, com notas sobre recorded_at nos comentários e em resultado.json:158; (d) EstadoCasoProjetado foi removido; (e) ApuracaoBlocoAgua.volumeCompleto passou a usar VolumeBlocoAgua, o comentário de BaseMonetaria foi corrigido para economia_tres_anos.csv, DefinicaoPrazo aceita DefinicaoPrazoDataFixa (vencimento do aporte F1) e DefinicaoPrazoDiasUteis, e BoletimAlerta não restringe base quando comprovado for false. Todos os literais canônicos não marcados como Proposto/Proposta foram conferidos diretamente nas fontes reais e existem literalmente na ordem canônica. Não surgiram fórmulas, código de runtime, imports, React, ausência tratada como zero, alteração das linhas 1-60 nem regressões. Restam apenas 3 achados menores de consistência de tipagem que não bloqueiam a aprovação; a aprovação R3 e a integração cabem ao responsável humano.",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L2-166): codigo 0, runtimeAprovado true, commit cea1735fa00a56ddbabf99019b11563a25ecf3d2 (candidato do ciclo 2 com o patch aplicado), com todos os 14 passos em codigo 0 (integridade, skills, agentes, tokens, dados, typecheck, lint, test 5/5, varredura, vite, orcamento 91563 bytes gzip, marca, e2e 6/6 e guardas 47/47). Ressalva informativa: o registro do portão vincula pelo commit e não repete o sha256 individual de src/dominio/tipos.ts."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cita campos reais e unidades sem fórmulas após a remoção de ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa (candidato.patch L170-178, L194; tipos.ts L348-357). Dinheiro em Centavos inteiros (ValorMonetario L224-228, MarcoFinanceiro L394-407, EstadoFinanceiro L455-467), volume em M3 inteiros com unidade 'm3' (MedidaVolume L231-234, VolumePresente L246-250), ausência explícita distinta de zero (ValorAusente L240-243, VolumeDiario L253, VolumeBlocoAgua L256, MedicaoObservavel L259, TotalMensalAgua L262-276), BaseMonetaria corrigida para dados/canonico/dados/economia_tres_anos.csv:2-4 (L78-79), BoletimAlerta discriminado por comprovado sem restringir base quando false (L285-299) e DefinicaoPrazo aceitando DefinicaoPrazoDataFixa (dados/canonico/dados/obrigacoes_resumo.json:10) e DefinicaoPrazoDiasUteis (L488-514)."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L1-587) e candidato.patch (L1-390): contêm exclusivamente comentários e declarações export type / export interface; zero imports, zero React, zero funções, constantes, enums ou código de runtime. As marcas de tipo em InstanteEvento (L189), InstanteConhecimento (L192) e InstanteDisponibilidade (L195) são puramente estáticas. Confirmado por typecheck (codigo 0) e varredura (codigo 0) em BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L68-76, L101-109)."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cada distinção temporal (L188-218, com marcas de tipo nominais e nota de recorded_at), financeira (L372-467, incluindo marcos E13 L410-420 e E13B L423-433), de prazo (L469-521) e de eixo separado (L278-370, L523-587, incluindo marco E14 L570-577) tem fonte identificada em comentário e EstadoCasoProjetado foi removido (candidato.patch L378-389). Conferência independente nas fontes reais confirmou literalmente todos os literais não marcados como Proposto/Proposta: 'America/New_York' (cenario.json:13), 'UM-01' e 'm3' (leituras_completas.csv:2-31), 'USD' (cenario.json:14), 'constant_2026' (economia_tres_anos.csv:2-4), AtorId (cenario.json:16-27 e atores.csv:2-11), AcaoId (cenario.json:28-88 e permissoes.csv:2-22), EventoId E00..E13->E13B->E14 (eventos.json:3-160), 'ANT-REC350' (lancamentos_consolidados.csv:2), DocumentoId 23 IDs na ordem do manifesto (documentos_manifesto.json:3-201), ObrigacaoId (obrigacoes_resumo.json:6,15,29,41), CenaId (cenario.json:106-163), ChaveMonetaria preservando ids pacto (cenario.json:95-105), 'express_synthetic_contract' (cenario.json:93), StatusAguaCanonico (guia_de_dados.md:62-64 e eventos_consolidados.csv:2-17), EscopoFinanceiro (obrigacoes_resumo.json:6,15), TipoLancamentoFinanceiro (lancamentos_consolidados.csv:2-6), '17:00:00' (obrigacoes_resumo.json:10,13,25), ProcedimentoHidricoCanonico e EstadoTransicaoCanonico (eventos_consolidados.csv:2-17). Todos os códigos propostos estão isolados em tipos *Proposto/*Proposta com o comentário padrão e listados em resultado.json:158-173."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": "candidato.patch (L1-5: altera exclusivamente src/dominio/tipos.ts, primeiro hunk a partir de L75), resultado.json (L103-119: diff lista apenas src/dominio/tipos.ts, raizIntacta true, baseIntacta true, ferramentasNegadas []) e src/dominio/tipos.ts (L1-60: os 9 tipos originais Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote permanecem integralmente intactos e compatíveis com src/gerado/pacote.ts:2)."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L419, L432 e L575 (MarcoHonraGarantiaE13, MarcoCreditoConfirmadoE13B e MarcoVendaAnunciadaE14) vs. L205-206 (DimensoesTempo): os três marcos tipam o campo conhecidoEm como InstanteEvento (__tempo: 'evento'), enquanto DimensoesTempo separa instanteEvento: InstanteEvento de conhecidoEm: InstanteConhecimento (__tempo: 'conhecimento'). Embora nos eventos canônicos ambos derivem do mesmo recorded_at, a assimetria de nomenclatura entre campo e marca de tipo pode causar atrito menor na implementação da borda de entrada."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L240-276 (ValorAusente, VolumePresente, MedicaoObservavel e TotalMensalAgua): os discriminadores estruturais 'ausente', 'presente' e 'completo' não constam como códigos literais nos dados canônicos e permanecem em tipos sem o sufixo Proposto no identificador. Como são tags estruturais de união discriminada, foram explicitamente documentados como propostos nos comentários (L239, L245, L258, L261) e listados em resultado.json:161, não gerando risco de confusão sobre a origem canônica."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L253/L256 (VolumeDiario e VolumeBlocoAgua) e L488-514 (DefinicaoPrazoDataFixa/DefinicaoPrazoDiasUteis): VolumeBlocoAgua e VolumeDiario compartilham exatamente a mesma estrutura (VolumePresente | ValorAusente) sem marca nominal distinta; e ambas as variantes de DefinicaoPrazo aceitam qualquer valor de TipoPrazoProposto sem amarrar 'vencimento_aporte' à variante de data fixa. Ademais, SituacaoVisibilidadeProposta (L221), ResultadoIdempotenciaProposto (L388) e ConsequenciaHidricaPermitidaProposta (L552) permanecem exportados para consumo futuro do oráculo/motor sem referência interna após a remoção de EstadoCasoProjetado."
    }
  ]
}
{
  "veredito": "APROVADO",
  "resumo": "Julgamento independente do ciclo de correção 2 de T-001 (contrato T-001-J2; execução do implementador T-001-92274547-a611-4e93-ac28-ccd4547638f6; candidato commit cea1735fa00a56ddbabf99019b11563a25ecf3d2; patch sha256 8eea26786583237fe8e4622d234665e41f81f87d8d3ff8afba3d26ee216c58a3; src/dominio/tipos.ts sha256 61514e494752273e2b77e8c8362502216ed338ca3f38a670e73edeb2e3011903; modelo pedido e observado gemini-4-neon-high; esforço pedido high, observado nao_exposto_pela_CLI em resultado.json:14-15, portanto não comprovado pela CLI). Todos os critérios C1 a C5 foram atendidos sem achado bloqueante nem achado importante pendente. As correções (a)-(e) do ciclo 2 e todos os achados importantes e menores do julgamento anterior (T-001-J-4b9c951f) foram integralmente resolvidos: (a) ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa removidos; (b) todos os literais não presentes literalmente nas fontes foram isolados em tipos com sufixo Proposto/Proposta e comentário padronizado ('código proposto; não consta das fontes; conceito em <arquivo §>'), ClassificacaoBlocoAgua foi separada em StatusAguaCanonico | ClassificacaoBlocoAguaProposta, e todos os literais propostos remanescentes foram listados em resultado.json:159-173; (c) InstanteEvento, InstanteConhecimento e InstanteDisponibilidade passaram a ser distintos em compilação por marca de tipo (readonly __tempo) sem runtime, com notas sobre recorded_at nos comentários e em resultado.json:158; (d) EstadoCasoProjetado foi removido; (e) ApuracaoBlocoAgua.volumeCompleto passou a usar VolumeBlocoAgua, o comentário de BaseMonetaria foi corrigido para economia_tres_anos.csv, DefinicaoPrazo aceita DefinicaoPrazoDataFixa (vencimento do aporte F1) e DefinicaoPrazoDiasUteis, e BoletimAlerta não restringe base quando comprovado for false. Todos os literais canônicos não marcados como Proposto/Proposta foram conferidos diretamente nas fontes reais e existem literalmente na ordem canônica. Não surgiram fórmulas, código de runtime, imports, React, ausência tratada como zero, alteração das linhas 1-60 nem regressões. Restam apenas 3 achados menores de consistência de tipagem que não bloqueiam a aprovação; a aprovação R3 e a integração cabem ao responsável humano.",
  "criterios": [
    {
      "id": "C1",
      "resultado": "atendido",
      "evidencia": ".pactum/anexos/orquestracao/execucoes/BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L2-166): codigo 0, runtimeAprovado true, commit cea1735fa00a56ddbabf99019b11563a25ecf3d2 (candidato do ciclo 2 com o patch aplicado), com todos os 14 passos em codigo 0 (integridade, skills, agentes, tokens, dados, typecheck, lint, test 5/5, varredura, vite, orcamento 91563 bytes gzip, marca, e2e 6/6 e guardas 47/47). Ressalva informativa: o registro do portão vincula pelo commit e não repete o sha256 individual de src/dominio/tipos.ts."
    },
    {
      "id": "C2",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cita campos reais e unidades sem fórmulas após a remoção de ComparacaoFaixaInteira e ApuracaoBlocoAgua.comparacaoFaixa (candidato.patch L170-178, L194; tipos.ts L348-357). Dinheiro em Centavos inteiros (ValorMonetario L224-228, MarcoFinanceiro L394-407, EstadoFinanceiro L455-467), volume em M3 inteiros com unidade 'm3' (MedidaVolume L231-234, VolumePresente L246-250), ausência explícita distinta de zero (ValorAusente L240-243, VolumeDiario L253, VolumeBlocoAgua L256, MedicaoObservavel L259, TotalMensalAgua L262-276), BaseMonetaria corrigida para dados/canonico/dados/economia_tres_anos.csv:2-4 (L78-79), BoletimAlerta discriminado por comprovado sem restringir base quando false (L285-299) e DefinicaoPrazo aceitando DefinicaoPrazoDataFixa (dados/canonico/dados/obrigacoes_resumo.json:10) e DefinicaoPrazoDiasUteis (L488-514)."
    },
    {
      "id": "C3",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L1-587) e candidato.patch (L1-390): contêm exclusivamente comentários e declarações export type / export interface; zero imports, zero React, zero funções, constantes, enums ou código de runtime. As marcas de tipo em InstanteEvento (L189), InstanteConhecimento (L192) e InstanteDisponibilidade (L195) são puramente estáticas. Confirmado por typecheck (codigo 0) e varredura (codigo 0) em BOOT-completo-50bd782b-b694-4e03-ae46-c83cbe90288c.json (L68-76, L101-109)."
    },
    {
      "id": "C4",
      "resultado": "atendido",
      "evidencia": "src/dominio/tipos.ts (L66-587): cada distinção temporal (L188-218, com marcas de tipo nominais e nota de recorded_at), financeira (L372-467, incluindo marcos E13 L410-420 e E13B L423-433), de prazo (L469-521) e de eixo separado (L278-370, L523-587, incluindo marco E14 L570-577) tem fonte identificada em comentário e EstadoCasoProjetado foi removido (candidato.patch L378-389). Conferência independente nas fontes reais confirmou literalmente todos os literais não marcados como Proposto/Proposta: 'America/New_York' (cenario.json:13), 'UM-01' e 'm3' (leituras_completas.csv:2-31), 'USD' (cenario.json:14), 'constant_2026' (economia_tres_anos.csv:2-4), AtorId (cenario.json:16-27 e atores.csv:2-11), AcaoId (cenario.json:28-88 e permissoes.csv:2-22), EventoId E00..E13->E13B->E14 (eventos.json:3-160), 'ANT-REC350' (lancamentos_consolidados.csv:2), DocumentoId 23 IDs na ordem do manifesto (documentos_manifesto.json:3-201), ObrigacaoId (obrigacoes_resumo.json:6,15,29,41), CenaId (cenario.json:106-163), ChaveMonetaria preservando ids pacto (cenario.json:95-105), 'express_synthetic_contract' (cenario.json:93), StatusAguaCanonico (guia_de_dados.md:62-64 e eventos_consolidados.csv:2-17), EscopoFinanceiro (obrigacoes_resumo.json:6,15), TipoLancamentoFinanceiro (lancamentos_consolidados.csv:2-6), '17:00:00' (obrigacoes_resumo.json:10,13,25), ProcedimentoHidricoCanonico e EstadoTransicaoCanonico (eventos_consolidados.csv:2-17). Todos os códigos propostos estão isolados em tipos *Proposto/*Proposta com o comentário padrão e listados em resultado.json:158-173."
    },
    {
      "id": "C5",
      "resultado": "atendido",
      "evidencia": "candidato.patch (L1-5: altera exclusivamente src/dominio/tipos.ts, primeiro hunk a partir de L75), resultado.json (L103-119: diff lista apenas src/dominio/tipos.ts, raizIntacta true, baseIntacta true, ferramentasNegadas []) e src/dominio/tipos.ts (L1-60: os 9 tipos originais Instante, DiaCivil, Centavos, M3, Evento, Documento, Leitura, Lancamento e Pacote permanecem integralmente intactos e compatíveis com src/gerado/pacote.ts:2)."
    }
  ],
  "achados": [
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L419, L432 e L575 (MarcoHonraGarantiaE13, MarcoCreditoConfirmadoE13B e MarcoVendaAnunciadaE14) vs. L205-206 (DimensoesTempo): os três marcos tipam o campo conhecidoEm como InstanteEvento (__tempo: 'evento'), enquanto DimensoesTempo separa instanteEvento: InstanteEvento de conhecidoEm: InstanteConhecimento (__tempo: 'conhecimento'). Embora nos eventos canônicos ambos derivem do mesmo recorded_at, a assimetria de nomenclatura entre campo e marca de tipo pode causar atrito menor na implementação da borda de entrada."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L240-276 (ValorAusente, VolumePresente, MedicaoObservavel e TotalMensalAgua): os discriminadores estruturais 'ausente', 'presente' e 'completo' não constam como códigos literais nos dados canônicos e permanecem em tipos sem o sufixo Proposto no identificador. Como são tags estruturais de união discriminada, foram explicitamente documentados como propostos nos comentários (L239, L245, L258, L261) e listados em resultado.json:161, não gerando risco de confusão sobre a origem canônica."
    },
    {
      "severidade": "menor",
      "arquivo": "src/dominio/tipos.ts",
      "descricao": "L253/L256 (VolumeDiario e VolumeBlocoAgua) e L488-514 (DefinicaoPrazoDataFixa/DefinicaoPrazoDiasUteis): VolumeBlocoAgua e VolumeDiario compartilham exatamente a mesma estrutura (VolumePresente | ValorAusente) sem marca nominal distinta; e ambas as variantes de DefinicaoPrazo aceitam qualquer valor de TipoPrazoProposto sem amarrar 'vencimento_aporte' à variante de data fixa. Ademais, SituacaoVisibilidadeProposta (L221), ResultadoIdempotenciaProposto (L388) e ConsequenciaHidricaPermitidaProposta (L552) permanecem exportados para consumo futuro do oráculo/motor sem referência interna após a remoção de EstadoCasoProjetado."
    }
  ]
}

