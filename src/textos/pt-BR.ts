import type {
  StatusBlocoAguaProjecao,
  StatusFinanceiroProjecao,
} from '../dominio/projecao';
import type {
  AtorId,
  EstadoTransicaoCanonico,
  EventoId,
  ProcedimentoHidricoCanonico,
} from '../dominio/tipos';
import type { AvisoUrl } from '../replay/navegacao';

export type EtapaJornada = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type PassoFala = 'inicio' | EventoId | 'conta' | 'conclusao';
export type AvisoUrlJornada = Exclude<AvisoUrl, 'foco_desconhecido'>;

export interface DefinicaoEtapaTexto {
  readonly nome: string;
  readonly titulo: string;
}

export const textos = {
  pular: 'Pular para o conteúdo',
  marca: 'Pactum',
  slogan: 'Compromissos em operação.',
  campus: 'Campus Horizonte',
  ficcao: 'Cenário fictício · 2035',
  posicaoCabecalho: (instante: string): string =>
    `Posição: ${instante} (Nova York)`,

  jornada: {
    progressoRegiao: 'Etapas da jornada',
    posicaoEvento: (atual: number, total: number): string =>
      `Evento ${atual} de ${total}`,
    acontecimentoAtual: 'Acontecimento atual',
    anuncioPasso: (tituloEtapa: string, fala: string): string =>
      `${tituloEtapa}. ${fala}`,

    etapas: {
      1: {
        nome: 'Início',
        titulo: 'Um acordo que precisa ser acompanhado',
      },
      2: {
        nome: 'Evidência incompleta',
        titulo: 'Fechamento incompleto',
      },
      3: {
        nome: 'Registro recebido',
        titulo: 'A regra muda o teste',
      },
      4: {
        nome: 'Revisão',
        titulo: 'Contestar é parte do processo',
      },
      5: {
        nome: 'Garantia',
        titulo: 'Benefício e garantia',
      },
      6: {
        nome: 'Continuidade',
        titulo: 'Mudança de proprietário',
      },
      7: {
        nome: 'A conta',
        titulo: 'A conta para o proprietário',
      },
      8: {
        nome: 'Conclusão',
        titulo: 'O que a Pactum entrega',
      },
    } satisfies Record<EtapaJornada, DefinicaoEtapaTexto>,

    analista: {
      nome: 'Laura Narume',
      cargo: 'Analista da Pactum',
      retratoAlt:
        'Retrato ilustrado de Laura Narume, analista da Pactum (personagem fictícia)',
    },

    falas: {
      inicio:
        'Olá, eu sou Laura Narume, analista da Pactum. Estamos em 2035, num cenário fictício. O Campus Horizonte, na Pensilvânia, assumiu dois compromissos com a comunidade: respeitar um limite de uso de água da rede e pagar um aporte de US$ 500 mil a um fundo local. A Pactum acompanha esse acordo para o proprietário e torna o cumprimento examinável por quem tem direito de cobrar. Vou mostrar, passo a passo, o fechamento de novembro.',
      E00: 'É 3 de dezembro, e estamos fechando novembro. Falta uma leitura de água: temos 29 de 30 dias e 12.420 m³ observados, então o total do mês ainda é desconhecido. O fundo recebeu US$ 350 mil dos US$ 500 mil devidos. Antes de concluir qualquer coisa, eu mostro o que ainda não dá para afirmar.',
      E01: 'Chegou a leitura que faltava, do dia 15. Agora o mês está completo: 13.000 m³. Olhando só o total, parece dentro do esperado. Mas o acordo tem uma regra própria para os dias de alerta.',
      E02: 'Separo a janela de alerta, de 11 a 20 de novembro. Nesses dez dias, foram 4.000 m³ diante de um orçamento de 3.500. A média do mês escondia esse excesso.',
      E03: 'Comunico o achado às partes. Comunicar não é punir: o operador tem prazo para contestar, e eu deixo claro quem pode agir agora.',
      E04: 'No outro compromisso, a Fundação notifica o saldo de US$ 150 mil. O prazo de cura vai até 10 de dezembro, às 17h. Um compromisso não suspende o outro.',
      E05: 'O operador contestou a janela da leitura. A contestação entra no processo, mas a leitura continua registrada: nada é apagado para resolver uma divergência.',
      E06: 'Um especialista examinou a evidência e manteve o achado. A revisão fica identificada, com autor e data.',
      E07: 'O fiscal pede um plano de correção, com prazo até 12 de dezembro, às 17h. O caminho é corrigir, não aplicar uma sanção automática.',
      E08: 'A cura venceu sem o pagamento do saldo. O banco confirma que a garantia cobre US$ 500 mil. Só agora a Fundação pode pedir o acionamento.',
      E09: 'A Fundação autoriza o pedido de US$ 150 mil à garantia. Pedir não é receber: o fundo continua com US$ 350 mil.',
      E10: 'O banco aceitou os documentos do pedido. Aceite ainda não é dinheiro na conta: o recebido continua em US$ 350 mil.',
      E11: 'Voltando à água: o proprietário apresentou o plano no prazo. Apresentar um plano não prova que ele funciona.',
      E12: 'O fiscal registra que o plano chegou a tempo. O achado continua acima da regra; agora acompanhamos a implementação.',
      E13: 'O banco honrou US$ 150 mil e a garantia baixou para US$ 350 mil, com recomposição devida até 21 de dezembro. O valor está em conciliação: até a Fundação confirmar o crédito, eu não conto como recebido.',
      E13B: 'A Fundação confirmou o crédito da mesma operação. O fundo chega a US$ 500 mil, sem contar o dinheiro duas vezes.',
      E14: 'O proprietário anunciou a venda do campus. A venda não transfere as obrigações sozinha: as condições de transição não foram atestadas, a recomposição da garantia segue no prazo e a dívida continua com a Campus Horizonte LLC.',
      conta:
        'Falta a pergunta de quem paga. Neste cenário hipotético, acompanhar o acordo sem a Pactum custa US$ 250 mil por ano. Com a Pactum, são US$ 120 mil de assinatura e US$ 50 mil de custos que o proprietário mantém, mais US$ 60 mil de implantação no primeiro ano. Em três anos, US$ 570 mil contra US$ 750 mil: US$ 60 mil por ano de economia equivalente, sem desconto financeiro. Se a alternativa custar US$ 190 mil, empata; a Pactum não faz sentido para todo acordo.',
      conclusao:
        'Ao fim, não há um selo de "tudo certo". Há um achado de água em acompanhamento, um aporte recebido sem contar duas vezes e uma venda com pendências identificadas. É isso que a Pactum entrega: clareza para acompanhar e evidência para agir. O proprietário contrata esse serviço se ele custar menos ou entregar a qualidade necessária frente à alternativa; economia real e aceitação pelas partes ainda precisam ser validadas.',
    } satisfies Record<PassoFala, string>,

    obrigacoesInicio: {
      agua: 'Compromisso de respeitar o limite de uso de água da rede pública no ponto UM-01, com regra própria para dias de alerta. Acompanhado pela Pactum com registros da SAVH, sob fiscalização do Município de Vale Horizonte.',
      aporte:
        'Compromisso financeiro da Campus Horizonte LLC com o programa Fundo Horizonte, administrado pela Fundação Horizonte Comunitário e respaldado por garantia bancária vinculada.',
    },
  },

  controles: {
    regiao: 'Controles da jornada',
    comecarCaso: 'Começar caso',
    lerAcordo: 'Ler o acordo',
    avancar: 'Avançar história',
    irParaConclusao: 'Ir para a conclusão',
    voltar: 'Voltar',
    reiniciar: 'Reiniciar caso',
  },

  avisosUrl: {
    versao_diferente:
      'Este link é de outra versão do cenário. Mostrando o início da jornada.',
    evento_desconhecido:
      'Este link aponta para um evento que não existe neste cenário. Mostrando o início da jornada.',
  } satisfies Record<AvisoUrlJornada, string>,

  /** Descrições da coluna "Ator e acontecimento" de docs/roteiro-v2.md §7, com Pactum no lugar de Pacto. */
  eventos: {
    E00: 'Pactum abre revisão; conhece 29 leituras e recibo parcial',
    E01: 'SAVH disponibiliza leitura de 15/11',
    E02: 'Pactum prepara ficha/achado',
    E03: 'Pactum comunica achado hídrico',
    E04: 'Fundação notifica saldo financeiro, com recebimento registrado',
    E05: 'Operador contesta janela',
    E06: 'Especialista emite parecer',
    E07: 'Fiscal encaminha pedido de plano',
    E08: 'Banco atualiza situação da garantia',
    E09: 'Fundação autoriza pedido de US$ 150 mil com expediente',
    E10: 'Banco aceita documentos',
    E11: 'Proprietário apresenta plano',
    E12: 'Fiscal registra recebimento tempestivo',
    E13: 'Banco informa honra de US$ 150 mil e baixa',
    E13B: 'Fundação confirma crédito de US$ 150 mil pela mesma referência',
    E14: 'Proprietário anuncia venda do ativo',
  } satisfies Record<EventoId, string>,

  atores: {
    owner: 'Campus Horizonte LLC',
    operator: 'Horizonte Operações LLC',
    municipality: 'Município fictício de Vale Horizonte',
    foundation: 'Fundação Horizonte Comunitário',
    supplier: 'Serviço de Abastecimento de Vale Horizonte (SAVH)',
    pacto: 'Pactum',
    expert: 'Núcleo Verifica Água',
    bank: 'Banco Demonstrativo do Vale',
    buyer: 'Nova Horizonte LLC',
    viewer: 'Avaliador',
  } satisfies Record<AtorId, string>,

  cartoes: {
    agua: {
      titulo: 'Água da rede',
      periodoNormal: 'Período normal',
      janelaAlerta: 'Janela de alerta',
      dias: (observados: number, esperados: number): string =>
        `${observados} de ${esperados} dias`,
      observados: (volume: string): string => `${volume} observados`,
      cobertura: (observados: number, esperados: number): string =>
        `Cobertura: ${observados} de ${esperados} dias`,
      volumeObservado: (volume: string): string =>
        `Volume observado: ${volume}`,
      totalCompleto: (volumeOuDesconhecido: string): string =>
        `Total completo do mês: ${volumeOuDesconhecido}`,
      desconhecido: 'desconhecido',
      procedimentoPrefixo: 'Procedimento:',
      fichaTecnicaAindaNaoEmitida: 'Ficha técnica: ainda não emitida',
      fichaTecnicaEmitida: 'Ficha técnica: emitida',
    },
    aporte: {
      titulo: 'Aporte comunitário',
      recebido: (recebido: string, devido: string): string =>
        `Recebido: ${recebido} de ${devido}`,
      medidorNome: 'Recebimento confirmado',
      aindaDevido: (valor: string): string => `Ainda devido: ${valor}`,
      pedidoEmCurso: (valor: string): string =>
        `Pedido à garantia em curso: ${valor}`,
      emConciliacao: (valor: string): string => `Em conciliação: ${valor}`,
    },
    garantia: {
      titulo: 'Garantia',
      saldo: (valor: string): string => `Saldo da garantia: ${valor}`,
      exposicao: (valor: string): string =>
        `Exposição para novo pedido: ${valor}`,
      recomposicaoDevida: (valor: string): string =>
        `Recomposição devida: ${valor}`,
      prazoRecomposicao: (instante: string): string =>
        `Prazo de recomposição: ${instante}`,
      noPrazo: 'No prazo',
      vencido: 'Vencido',
    },
    continuidade: {
      titulo: 'Continuidade',
      transicaoPrefixo: 'Transição:',
      devedorVigente: (nome: string): string => `Devedor vigente: ${nome}`,
    },
  },

  statusAgua: {
    within_rule: 'Dentro da regra',
    above_rule: 'Acima da regra',
    insufficient_evidence: 'Evidência insuficiente',
    inconclusive: 'Inconclusivo',
  } satisfies Record<StatusBlocoAguaProjecao, string>,

  procedimentoAgua: {
    not_communicated: 'Sem comunicação de achado',
    communicated: 'Achado comunicado',
    contested: 'Contestação em revisão',
    technical_review_complete: 'Revisão técnica concluída',
    corrective_plan_requested: 'Plano corretivo solicitado',
    plan_submitted: 'Plano apresentado',
    implementation_pending: 'Implementação em acompanhamento',
  } satisfies Record<ProcedimentoHidricoCanonico, string>,

  statusFinanceiro: {
    partial_receipt: 'Recebimento parcial',
    cure_period: 'Prazo de cura em curso',
    cure_expired_balance_open: 'Cura vencida, saldo em aberto',
    draw_authorized_not_received: 'Pedido à garantia autorizado, sem recebimento',
    bank_documents_accepted_not_received:
      'Documentos aceitos pelo banco, sem recebimento',
    bank_honored_credit_pending: 'Honrado pelo banco, crédito em conciliação',
    benefit_received: 'Aporte recebido',
  } satisfies Record<StatusFinanceiroProjecao, string>,

  transicao: {
    not_announced: 'Nenhuma transição anunciada',
    conditions_not_attested: 'Condições de transição não atestadas',
  } satisfies Record<EstadoTransicaoCanonico, string>,

  fechar: 'Fechar detalhe',
  detalhe: 'Extrato do acordo',
  sintetico: 'Documento sintético',
  disponibilidadeAcordo: (instante: string): string =>
    `Fonte canônica conhecida na abertura E00. Disponível em ${instante} (Nova York).`,
  carregando: 'Carregando o extrato local…',
  falha:
    'Não foi possível carregar o extrato. Feche o detalhe e tente novamente.',

  evidencias: {
    tituloSecao: 'Evidências deste passo',
    abrirPrefixo: 'Abrir',
    disponivelDesde: (instante: string): string =>
      `Disponível desde ${instante}`,
    tituloVisor: (id: string, titulo: string): string => `${id} — ${titulo}`,
    emissorPrefixo: 'Emissor:',
    disponivelDesdeCabecalhoPrefixo: 'Disponível desde:',
    versaoCenarioPrefixo: 'Versão do cenário:',
    carregando: 'Carregando o documento…',
    falha: 'Não foi possível carregar o documento. Feche e tente novamente.',
    fechar: 'Fechar documento',
    tabelaRegiao: 'Tabela do documento',
    tabelaLegenda: 'Tabela do documento',
  },

  conta: {
    regiao: 'Conta do cenário',
    hipotese: {
      selo: 'Hipótese do caso',
      texto:
        'Custos ilustrativos de escopo equivalente, em USD constantes de 2026. Sem cotação, estudo de tempos nem ganho medido.',
    },
    destaqueComplemento:
      'por ano de economia equivalente neste cenário de três anos',
    destaqueSubtitulo: (percentual: string): string =>
      `${percentual} do custo alternativo · sem desconto financeiro`,
    tabelaTresAnos: {
      legenda: 'Comparação em três anos',
      colunaAno: (ano: number): string => `Ano ${ano}`,
      colunaTresAnos: 'Três anos',
      linhaAlternativa: 'Alternativa equivalente',
      linhaComPactum: 'Com Pactum, inclusive implantação',
      linhaDiferenca: 'Diferença a favor da Pactum',
    },
    premissas: {
      titulo: 'Premissas do cenário',
      implantacao: (valor: string): string => `Implantação: ${valor}, uma vez`,
      assinatura: (valor: string): string => `Assinatura: ${valor} por ano`,
      retidos: (valor: string): string =>
        `Custos que o proprietário mantém: ${valor} por ano, nos dois caminhos`,
      alternativa: (valor: string): string =>
        `Alternativa sem a Pactum: ${valor} por ano`,
    },
    recorrente: (valor: string): string =>
      `Depois da implantação, a economia recorrente é de ${valor} por ano. É outra medida: não se soma ao equivalente.`,
    verSensibilidades: 'Ver sensibilidades',
    sensibilidades: {
      titulo: 'Sensibilidades do cenário',
      descricao:
        'Valores anuais equivalentes, em USD constantes de 2026. Cada linha muda só o que está indicado em relação à base; a última combina mudanças.',
      fechar: 'Fechar sensibilidades',
      regiaoTabela: 'Tabela de sensibilidades',
      legendaTabela: 'Dez cenários',
      colunaCenario: 'Cenário',
      colunaComPactum: 'Com Pactum',
      colunaAlternativa: 'Alternativa',
      colunaDiferenca: 'Diferença a favor da Pactum',
      rotulosPorId: {
        base: 'Base: implantação US$ 60 mil, assinatura US$ 120 mil, retidos US$ 50 mil, 3 anos',
        alternativa190: 'Alternativa de US$ 190 mil',
        alternativa130: 'Alternativa de US$ 130 mil',
        retidos80: 'Retidos de US$ 80 mil',
        implantacao120: 'Implantação de US$ 120 mil',
        dois_anos: 'Horizonte de 2 anos',
        desconto10: 'Desconto de 10% a.a.',
        extra30: 'Extraordinários de US$ 30 mil por ano',
        preco150_retidos70: 'Assinatura de US$ 150 mil e retidos de US$ 70 mil',
        conjunto_desfavoravel:
          'Conjunto: retidos US$ 80 mil, implantação US$ 120 mil, alternativa US$ 220 mil',
      } as Readonly<Record<string, string>>,
      notaDesconto:
        'No desconto, a implantação entra no início e os custos no fim de cada ano, com taxa real ilustrativa de 10% a.a.; não é taxa validada de financiamento.',
      notaEmpate:
        'Com alternativa de US$ 190 mil há empate; abaixo disso, a Pactum custa mais. A Pactum não faz sentido para todo acordo.',
    },
  },

  campusCena: {
    visaoGeral: 'Visão geral',
    titulo: 'Mapa esquemático do campus',
    legenda: 'Representação esquemática',
    rotuloUm01: 'UM-01',
    rotuloAcordo: 'Acordo',
  },

  boasVindas: {
    titulo: 'Antes de começar, algumas preferências',
    saudacao: 'Olá! Vamos preparar a sua visita? Escolha o idioma, a aparência e como prefere explorar o caso.',
    idioma: 'Idioma',
    aparencia: 'Aparência',
    navegacao: 'Como você quer explorar?',
    recomendado: 'Guiado: recomendado para a primeira visita',
    orientacao: 'Recomendo começar pelo modo guiado: vou apresentar as evidências na ordem e explicar cada mudança do caso. No modo livre, você escolhe diretamente os momentos que quer explorar.',
    alterarDepois: 'Você pode mudar essas opções a qualquer momento no menu do cabeçalho.',
    comecar: 'Começar',
  },

  rodape: {
    cenario: 'Cenário',
  },
} as const;
