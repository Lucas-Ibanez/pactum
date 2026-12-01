// Gerado por ferramentas/compilar_dados.ts. Não editar.
export interface CenarioEconomiaGerado {
  readonly id: string;
  readonly parametros: {
    readonly implantacaoCentavos: number;
    readonly assinaturaAnualCentavos: number;
    readonly retidosAnualCentavos: number;
    readonly alternativaAnualCentavos: number;
    readonly anos: number;
    readonly taxaDesconto: number;
    readonly extraordinariosAnualCentavos: number;
  };
}
export const cenariosEconomia: readonly CenarioEconomiaGerado[] = [
  {
    "id": "base",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "alternativa190",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 19000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "alternativa130",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 13000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "retidos80",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 8000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "implantacao120",
    "parametros": {
      "implantacaoCentavos": 12000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "dois_anos",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 2,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "desconto10",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0.1,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "extra30",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 5000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 3000000
    }
  },
  {
    "id": "preco150_retidos70",
    "parametros": {
      "implantacaoCentavos": 6000000,
      "assinaturaAnualCentavos": 15000000,
      "retidosAnualCentavos": 7000000,
      "alternativaAnualCentavos": 25000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  },
  {
    "id": "conjunto_desfavoravel",
    "parametros": {
      "implantacaoCentavos": 12000000,
      "assinaturaAnualCentavos": 12000000,
      "retidosAnualCentavos": 8000000,
      "alternativaAnualCentavos": 22000000,
      "anos": 3,
      "taxaDesconto": 0,
      "extraordinariosAnualCentavos": 0
    }
  }
];
