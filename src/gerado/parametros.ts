// Gerado por ferramentas/compilar_dados.ts. Não editar.
import type { ParametrosCenario } from '../dominio/tipos';
export const parametros = {
  "fuso": "America/New_York",
  "agua": {
    "competencia": "2035-11",
    "ponto": "UM-01",
    "unidade": "m3",
    "alertaInicioInclusivo": "2035-11-11",
    "alertaFimExclusivo": "2035-11-21",
    "alertaInicioInstante": "2035-11-11T00:00:00-05:00",
    "alertaFimInstante": "2035-11-21T00:00:00-05:00",
    "alertaDocumentoFonte": "D04",
    "alertaBase": "express_synthetic_contract",
    "orcamentoDiarioNormalM3": 500,
    "orcamentoDiarioAlertaM3": 350,
    "faixaInferiorPct": 98,
    "faixaSuperiorPct": 102
  },
  "financeiro": {
    "devidoCentavos": 50000000,
    "garantiaInicialCentavos": 50000000,
    "vencimentoAporte": "2035-11-30T17:00:00-05:00",
    "curaDiasUteis": 5,
    "curaTermina": "2035-12-10T17:00:00-05:00",
    "recomposicaoDiasUteis": 5,
    "horaLimiteLocal": "17:00:00",
    "offsetPadraoInverno": "-05:00",
    "instrumentoGarantia": "SIM-GAR-500",
    "garantiaValidadeAte": "2036-03-31",
    "pactoCustodiaRecursos": false
  },
  "continuidade": {
    "devedorAtorId": "owner",
    "devedorNome": "Campus Horizonte LLC",
    "compradorPretendidoAtorId": "buyer"
  }
} satisfies ParametrosCenario;
