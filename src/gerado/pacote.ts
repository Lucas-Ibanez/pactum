// Gerado por ferramentas/compilar_dados.ts. Não editar.
import type { Pacote } from '../dominio/tipos';
export const pacote = {
  "id": "HZ-2031-01",
  "versao": "2.0",
  "fuso": "America/New_York",
  "sintetico": true,
  "atores": {
    "owner": "Campus Horizonte LLC — devedor, pagador da Pacto e responsavel pela correcao",
    "operator": "Horizonte Operacoes LLC — acesso operacional e apresentacao de contestacao",
    "municipality": "Municipio ficticio de Vale Horizonte — fiscal do acordo e encaminhamento hidrico",
    "foundation": "Fundacao Horizonte Comunitario — administra Fundo Horizonte e e beneficiaria da garantia",
    "supplier": "Servico de Abastecimento de Vale Horizonte (SAVH) — boletim e registros UM-01",
    "pacto": "Pacto — prepara, calcula, verifica rotina e coordena; nao decide direitos controversos",
    "expert": "Nucleo Verifica Agua — especialista externo designado para questao tecnica",
    "bank": "Banco Demonstrativo do Vale — emissor ficticio da garantia e confirmacao de liquidacao",
    "buyer": "Nova Horizonte LLC — compradora pretendida do ativo, ainda nao devedora",
    "viewer": "Avaliador — percorre o replay; nao executa atos reais nem representa os atores"
  },
  "monetarioCentavos": {
    "contribution": 50000000,
    "initial_receipt": 35000000,
    "draw_request": 15000000,
    "initial_guarantee": 50000000,
    "implementation_fee": 6000000,
    "annual_fee": 12000000,
    "client_retained_annual": 5000000,
    "comparison_annual": 25000000,
    "pacto_direct_annual_hypothesis": 9000000
  },
  "eventos": [
    {
      "id": "E00",
      "ordem": 0,
      "capitulo": 1,
      "conhecidoEm": "2035-12-03T09:00:00-05:00",
      "ator": "pacto",
      "acao": "open_review",
      "documentos": [
        "D01",
        "D02",
        "D03",
        "D04",
        "D05",
        "D06",
        "D18",
        "D21"
      ]
    },
    {
      "id": "E01",
      "ordem": 1,
      "capitulo": 2,
      "conhecidoEm": "2035-12-03T11:00:00-05:00",
      "ator": "supplier",
      "acao": "publish_meter_record",
      "documentos": [
        "D07"
      ]
    },
    {
      "id": "E02",
      "ordem": 2,
      "capitulo": 2,
      "conhecidoEm": "2035-12-03T11:30:00-05:00",
      "ator": "pacto",
      "acao": "prepare_routine_finding",
      "documentos": [
        "D19"
      ]
    },
    {
      "id": "E03",
      "ordem": 3,
      "capitulo": 2,
      "conhecidoEm": "2035-12-03T14:00:00-05:00",
      "ator": "pacto",
      "acao": "communicate_finding",
      "documentos": [
        "D08A"
      ]
    },
    {
      "id": "E04",
      "ordem": 4,
      "capitulo": 2,
      "conhecidoEm": "2035-12-03T14:05:00-05:00",
      "ator": "foundation",
      "acao": "issue_financial_notice",
      "documentos": [
        "D08F"
      ]
    },
    {
      "id": "E05",
      "ordem": 5,
      "capitulo": 3,
      "conhecidoEm": "2035-12-04T10:00:00-05:00",
      "ator": "operator",
      "acao": "submit_contestation",
      "documentos": [
        "D09"
      ]
    },
    {
      "id": "E06",
      "ordem": 6,
      "capitulo": 3,
      "conhecidoEm": "2035-12-06T15:00:00-05:00",
      "ator": "expert",
      "acao": "issue_technical_opinion",
      "documentos": [
        "D10"
      ]
    },
    {
      "id": "E07",
      "ordem": 7,
      "capitulo": 3,
      "conhecidoEm": "2035-12-07T10:00:00-05:00",
      "ator": "municipality",
      "acao": "request_corrective_plan",
      "documentos": [
        "D11"
      ]
    },
    {
      "id": "E08",
      "ordem": 8,
      "capitulo": 4,
      "conhecidoEm": "2035-12-11T08:45:00-05:00",
      "ator": "bank",
      "acao": "refresh_guarantee_status",
      "documentos": [
        "D20"
      ]
    },
    {
      "id": "E09",
      "ordem": 9,
      "capitulo": 4,
      "conhecidoEm": "2035-12-11T10:00:00-05:00",
      "ator": "foundation",
      "acao": "authorize_draw",
      "documentos": [
        "D14"
      ]
    },
    {
      "id": "E10",
      "ordem": 10,
      "capitulo": 4,
      "conhecidoEm": "2035-12-12T11:00:00-05:00",
      "ator": "bank",
      "acao": "accept_draw_documents",
      "documentos": [
        "D15"
      ]
    },
    {
      "id": "E11",
      "ordem": 11,
      "capitulo": 4,
      "conhecidoEm": "2035-12-12T16:00:00-05:00",
      "ator": "owner",
      "acao": "submit_corrective_plan",
      "documentos": [
        "D12"
      ]
    },
    {
      "id": "E12",
      "ordem": 12,
      "capitulo": 4,
      "conhecidoEm": "2035-12-13T10:00:00-05:00",
      "ator": "municipality",
      "acao": "acknowledge_plan_receipt",
      "documentos": [
        "D13"
      ]
    },
    {
      "id": "E13",
      "ordem": 13,
      "capitulo": 4,
      "conhecidoEm": "2035-12-14T11:00:00-05:00",
      "ator": "bank",
      "acao": "confirm_settlement",
      "documentos": [
        "D16"
      ]
    },
    {
      "id": "E13B",
      "ordem": 14,
      "capitulo": 4,
      "conhecidoEm": "2035-12-14T16:00:00-05:00",
      "ator": "foundation",
      "acao": "confirm_beneficiary_credit",
      "documentos": [
        "D22"
      ]
    },
    {
      "id": "E14",
      "ordem": 15,
      "capitulo": 5,
      "conhecidoEm": "2035-12-17T09:00:00-05:00",
      "ator": "owner",
      "acao": "announce_asset_sale",
      "documentos": [
        "D17"
      ]
    }
  ],
  "documentos": [
    {
      "id": "D01",
      "titulo": "Extratos do acordo HZ-2031-01",
      "emissor": "owner",
      "disponivelEm": "2031-01-01T12:00:00-05:00",
      "caminho": "documentos/D01.md",
      "sha256": "5da6f17f4914ce1345432c745d573fbeebf91325f99eb5c849510fc07c154017",
      "sintetico": true
    },
    {
      "id": "D02",
      "titulo": "Designacao e competencias",
      "emissor": "municipality",
      "disponivelEm": "2035-01-02T10:00:00-05:00",
      "caminho": "documentos/D02.md",
      "sha256": "80bec028d66fa9aba62e3253b110e66ec7994ec09af672d2cad5dbe57b15a76b",
      "sintetico": true
    },
    {
      "id": "D03",
      "titulo": "Protocolo sintetico de medicao e qualidade",
      "emissor": "expert",
      "disponivelEm": "2035-10-20T10:00:00-04:00",
      "caminho": "documentos/D03.md",
      "sha256": "4e151b3163e27938039effd3f324b139d101e7d2a0e119d3718d667ff95dbbb7",
      "sintetico": true
    },
    {
      "id": "D04",
      "titulo": "Boletim operacional SAVH HZ-2035-11",
      "emissor": "supplier",
      "disponivelEm": "2035-11-10T09:00:00-05:00",
      "caminho": "documentos/D04.md",
      "sha256": "04969947ec2020a181d5fde90906379655f99dc5f78fce210373353c214afb2f",
      "sintetico": true
    },
    {
      "id": "D05",
      "titulo": "Manifesto da exportacao parcial de novembro",
      "emissor": "supplier",
      "disponivelEm": "2035-12-03T08:30:00-05:00",
      "caminho": "documentos/D05.md",
      "sha256": "9d67c13bdbaff2beb6c7d613c716019b5eb4874d6d665a2b92d8496be508f128",
      "sintetico": true
    },
    {
      "id": "D06",
      "titulo": "Confirmacao de recebimento parcial",
      "emissor": "bank",
      "disponivelEm": "2035-11-30T15:10:00-05:00",
      "caminho": "documentos/D06.md",
      "sha256": "db1d543f606364a917b100bed1b394a42d6be6126c569ff067fb51431f0d1165",
      "sintetico": true
    },
    {
      "id": "D07",
      "titulo": "Registro tardio UM-01 de 15/11",
      "emissor": "supplier",
      "disponivelEm": "2035-12-03T11:00:00-05:00",
      "caminho": "documentos/D07.md",
      "sha256": "d4ed4fc14b1aeb100aacee28bdd1ae80abc08c795d199644241e7a6285fe59da",
      "sintetico": true
    },
    {
      "id": "D08A",
      "titulo": "Comunicacao do achado hidrico",
      "emissor": "pacto",
      "disponivelEm": "2035-12-03T14:00:00-05:00",
      "caminho": "documentos/D08A.md",
      "sha256": "5e7d623b4b145caaea1188ea49415e2bea6b31e92a36a905f4c55df698eae573",
      "sintetico": true
    },
    {
      "id": "D08F",
      "titulo": "Notificacao financeira e recebimento",
      "emissor": "foundation",
      "disponivelEm": "2035-12-03T14:05:00-05:00",
      "caminho": "documentos/D08F.md",
      "sha256": "c2cd751d67f5a224841de21ed7eec5c97cab60fbf0f5a984b0444f5b4f18e9f4",
      "sintetico": true
    },
    {
      "id": "D09",
      "titulo": "Contestacao da janela de leitura",
      "emissor": "operator",
      "disponivelEm": "2035-12-04T10:00:00-05:00",
      "caminho": "documentos/D09.md",
      "sha256": "55f1b28ed76844e9125b418f9fe9096cd701d256dd25e05cf0c0ede960983a0b",
      "sintetico": true
    },
    {
      "id": "D10",
      "titulo": "Parecer tecnico sobre a contestacao",
      "emissor": "expert",
      "disponivelEm": "2035-12-06T15:00:00-05:00",
      "caminho": "documentos/D10.md",
      "sha256": "ed3030f0ed775af7f16112b33128842dff6469ee510647ab60ee27a4f8c4d926",
      "sintetico": true
    },
    {
      "id": "D11",
      "titulo": "Encaminhamento contratual apos revisao",
      "emissor": "municipality",
      "disponivelEm": "2035-12-07T10:00:00-05:00",
      "caminho": "documentos/D11.md",
      "sha256": "4d45787190c15b00b598f93738519b40d3e1220a465f2478ed983c960dd0e43e",
      "sintetico": true
    },
    {
      "id": "D12",
      "titulo": "Plano corretivo apresentado",
      "emissor": "owner",
      "disponivelEm": "2035-12-12T16:00:00-05:00",
      "caminho": "documentos/D12.md",
      "sha256": "5d4fdf26be14c9e230b644c146d596e9eff6fdd13e5d37e27bae8abb19d61948",
      "sintetico": true
    },
    {
      "id": "D13",
      "titulo": "Recebimento do plano e acompanhamento",
      "emissor": "municipality",
      "disponivelEm": "2035-12-13T10:00:00-05:00",
      "caminho": "documentos/D13.md",
      "sha256": "ff291b57bbdf90d2d3b756627ea6985021570c193d11c7ac23a68f34136f1ab0",
      "sintetico": true
    },
    {
      "id": "D14",
      "titulo": "Autorizacao e expediente de acionamento",
      "emissor": "foundation",
      "disponivelEm": "2035-12-11T10:00:00-05:00",
      "caminho": "documentos/D14.md",
      "sha256": "52eadae5323fed45cf84f0fe2e937e1f2972f1906de88d5777e39674618c963c",
      "sintetico": true
    },
    {
      "id": "D15",
      "titulo": "Aceite documental pelo banco",
      "emissor": "bank",
      "disponivelEm": "2035-12-12T11:00:00-05:00",
      "caminho": "documentos/D15.md",
      "sha256": "22b00785e75d3f8307e353d2ad4f4d3d519995674e6dd0cacf96d633a2a65c1f",
      "sintetico": true
    },
    {
      "id": "D16",
      "titulo": "Honra da garantia e credito a confirmar",
      "emissor": "bank",
      "disponivelEm": "2035-12-14T11:00:00-05:00",
      "caminho": "documentos/D16.md",
      "sha256": "15441e5b78c7d421784a10e32bdce475b583357eb4bcfe1b9805cb45729b7a82",
      "sintetico": true
    },
    {
      "id": "D22",
      "titulo": "Confirmacao de credito pela beneficiaria",
      "emissor": "foundation",
      "disponivelEm": "2035-12-14T16:00:00-05:00",
      "caminho": "documentos/D22.md",
      "sha256": "f83a45370c22bbe24a3459043310be8310b02c3a12a758ad0c28643e549229e4",
      "sintetico": true
    },
    {
      "id": "D17",
      "titulo": "Dossie de continuidade para venda anunciada",
      "emissor": "owner",
      "disponivelEm": "2035-12-17T09:00:00-05:00",
      "caminho": "documentos/D17.md",
      "sha256": "9aa4b2773374e80f25c961b5b81a1c67115df023bc8c73ef2ef830ec4a89e31d",
      "sintetico": true
    },
    {
      "id": "D18",
      "titulo": "Memoria economica ilustrativa",
      "emissor": "owner",
      "disponivelEm": "2035-01-02T11:00:00-05:00",
      "caminho": "documentos/D18.md",
      "sha256": "c771d82ed227d40285bfc5b8e2aa4cc45686a4a573e1ab7d109c9af70ac0a147",
      "sintetico": true
    },
    {
      "id": "D19",
      "titulo": "Ficha tecnica e achado preliminar",
      "emissor": "pacto",
      "disponivelEm": "2035-12-03T11:30:00-05:00",
      "caminho": "documentos/D19.md",
      "sha256": "965f344481c74d313d1f1e8ee243f73ab60ffb476843dd883a41f24483ef88b0",
      "sintetico": true
    },
    {
      "id": "D20",
      "titulo": "Situacao atualizada antes do pedido",
      "emissor": "bank",
      "disponivelEm": "2035-12-11T08:45:00-05:00",
      "caminho": "documentos/D20.md",
      "sha256": "957d3208766bc4d799ffa2ff2e175b32fb2b789c9e6b1783e43ff4e61c2ff466",
      "sintetico": true
    },
    {
      "id": "D21",
      "titulo": "Extrato do instrumento de garantia SIM-GAR-500",
      "emissor": "bank",
      "disponivelEm": "2035-01-02T10:00:00-05:00",
      "caminho": "documentos/D21.md",
      "sha256": "96f79bd8453155696d3951085c984f7f28742befad97ba577f02b535365bd3a7",
      "sintetico": true
    }
  ],
  "leituras": [
    {
      "id": "SIM-UM01-20351101",
      "dia": "2035-11-01",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351102",
      "dia": "2035-11-02",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351103",
      "dia": "2035-11-03",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351104",
      "dia": "2035-11-04",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351105",
      "dia": "2035-11-05",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351106",
      "dia": "2035-11-06",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351107",
      "dia": "2035-11-07",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351108",
      "dia": "2035-11-08",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351109",
      "dia": "2035-11-09",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351110",
      "dia": "2035-11-10",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351111",
      "dia": "2035-11-11",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351112",
      "dia": "2035-11-12",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351113",
      "dia": "2035-11-13",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351114",
      "dia": "2035-11-14",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351115",
      "dia": "2035-11-15",
      "ponto": "UM-01",
      "volume": 580,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D07",
      "disponivelEm": "2035-12-03T11:00:00-05:00"
    },
    {
      "id": "SIM-UM01-20351116",
      "dia": "2035-11-16",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351117",
      "dia": "2035-11-17",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351118",
      "dia": "2035-11-18",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351119",
      "dia": "2035-11-19",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351120",
      "dia": "2035-11-20",
      "ponto": "UM-01",
      "volume": 380,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351121",
      "dia": "2035-11-21",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351122",
      "dia": "2035-11-22",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351123",
      "dia": "2035-11-23",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351124",
      "dia": "2035-11-24",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351125",
      "dia": "2035-11-25",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351126",
      "dia": "2035-11-26",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351127",
      "dia": "2035-11-27",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351128",
      "dia": "2035-11-28",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351129",
      "dia": "2035-11-29",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    },
    {
      "id": "SIM-UM01-20351130",
      "dia": "2035-11-30",
      "ponto": "UM-01",
      "volume": 450,
      "unidade": "m3",
      "fonte": "SAVH-DEMO",
      "documento": "D05",
      "disponivelEm": "2035-12-03T08:30:00-05:00"
    }
  ],
  "lancamentos": [
    {
      "id": "FIN-01",
      "evento": "ANT-REC350",
      "registradoEm": "2035-11-30T15:10:00-05:00",
      "ator": "bank",
      "tipo": "credito_inicial_confirmado",
      "referenciaCentavos": 35000000,
      "transacao": "SIM-TX-350",
      "pedido": null,
      "documento": "D06",
      "recebidoCentavos": 35000000,
      "garantiaCentavos": 0,
      "pedidoCentavos": 0,
      "conciliacaoCentavos": 0
    },
    {
      "id": "FIN-02",
      "evento": "E09",
      "registradoEm": "2035-12-11T10:00:00-05:00",
      "ator": "foundation",
      "tipo": "pedido_autorizado",
      "referenciaCentavos": 15000000,
      "transacao": null,
      "pedido": "SIM-REQ-150",
      "documento": "D14",
      "recebidoCentavos": 0,
      "garantiaCentavos": 0,
      "pedidoCentavos": 15000000,
      "conciliacaoCentavos": 0
    },
    {
      "id": "FIN-03",
      "evento": "E10",
      "registradoEm": "2035-12-12T11:00:00-05:00",
      "ator": "bank",
      "tipo": "aceite_documental_sem_pagamento",
      "referenciaCentavos": 15000000,
      "transacao": null,
      "pedido": "SIM-REQ-150",
      "documento": "D15",
      "recebidoCentavos": 0,
      "garantiaCentavos": 0,
      "pedidoCentavos": 0,
      "conciliacaoCentavos": 0
    },
    {
      "id": "FIN-04",
      "evento": "E13",
      "registradoEm": "2035-12-14T11:00:00-05:00",
      "ator": "bank",
      "tipo": "honra_com_credito_a_conciliar",
      "referenciaCentavos": 15000000,
      "transacao": "SIM-TX-GAR-150",
      "pedido": "SIM-REQ-150",
      "documento": "D16",
      "recebidoCentavos": 0,
      "garantiaCentavos": -15000000,
      "pedidoCentavos": -15000000,
      "conciliacaoCentavos": 15000000
    },
    {
      "id": "FIN-05",
      "evento": "E13B",
      "registradoEm": "2035-12-14T16:00:00-05:00",
      "ator": "foundation",
      "tipo": "credito_beneficiaria_confirmado",
      "referenciaCentavos": 15000000,
      "transacao": "SIM-TX-GAR-150",
      "pedido": "SIM-REQ-150",
      "documento": "D22",
      "recebidoCentavos": 15000000,
      "garantiaCentavos": 0,
      "pedidoCentavos": 0,
      "conciliacaoCentavos": -15000000
    }
  ]
} satisfies Pacote;
export const hashConteudo = '7dd2cc84f2c192c57211e4340f9735308b27a2ce0609a8b5d0c44751405660c1';
