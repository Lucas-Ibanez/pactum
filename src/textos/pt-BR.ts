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
import type { AvisoUrl, Capitulo } from '../replay/navegacao';

export const textos = {
  pular: 'Pular para o conteúdo',
  marca: 'Pactum',
  slogan: 'Compromissos em operação.',
  campus: 'Campus Horizonte',
  ficcao: 'Cenário fictício · 2035',
  periodoApurado: 'Período apurado: novembro de 2035',
  posicaoCabecalho: (instante: string): string => `Posição: ${instante} (Nova York)`,

  nav: {
    rotulo: 'Seções',
    visaoGeral: 'Visão geral',
    futuras: ['Acordo', 'Evidências', 'Histórico', 'Custos'] as const,
    emEtapaPosterior: 'em etapa posterior',
  },

  visaoGeral: {
    titulo: 'Visão geral do Campus Horizonte',
    introducao:
      'Acompanhamento do acordo HZ-2031-01 em novembro de 2035. O que este campus prometeu, o que conseguimos comprovar e quem pode agir agora?',
    posicaoEvento: (atual: number, total: number): string =>
      `Evento ${atual} de ${total}`,
    acontecimentoAtual: 'Acontecimento atual',
    anuncioEvento: (instante: string, descricao: string): string =>
      `${instante}: ${descricao}`,
  },

  controles: {
    regiao: 'Controles da história',
    avancar: 'Avançar história',
    voltar: 'Voltar um evento',
    reiniciar: 'Reiniciar história',
    fimDaHistoria: 'Fim da história: este é o último evento.',
  },

  capitulos: {
    regiao: 'Capítulos da história',
    titulos: {
      1: 'Capítulo 1: Evidência incompleta',
      2: 'Capítulo 2: Registro recebido',
      3: 'Capítulo 3: Revisão',
      4: 'Capítulo 4: Garantia',
      5: 'Capítulo 5: Continuidade',
    } satisfies Record<Capitulo, string>,
  },

  avisosUrl: {
    versao_diferente:
      'Este link é de outra versão do cenário. Mostrando a abertura (E00).',
    evento_desconhecido:
      'Este link aponta para um evento que não existe neste cenário. Mostrando a abertura (E00).',
    foco_desconhecido:
      'O destaque pedido no link não existe. O evento foi mantido, sem destaque.',
  } satisfies Record<AvisoUrl, string>,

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
    destacar: (titulo: string): string => `Destacar ${titulo}`,
    agua: {
      titulo: 'Água da rede',
      periodoNormal: 'Período normal',
      janelaAlerta: 'Janela de alerta',
      dias: (observados: number, esperados: number): string =>
        `${observados} de ${esperados} dias`,
      observados: (volume: string): string => `${volume} observados`,
      cobertura: (observados: number, esperados: number): string =>
        `Cobertura: ${observados} de ${esperados} dias`,
      volumeObservado: (volume: string): string => `Volume observado: ${volume}`,
      totalCompleto: (volumeOuDesconhecido: string): string =>
        `Total completo do mês: ${volumeOuDesconhecido}`,
      desconhecido: 'desconhecido',
      procedimentoPrefixo: 'Procedimento:',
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

  cartao: 'Acordo do Campus Horizonte',
  descricao:
    'Partes, obrigações e competências reunidas em um extrato do acordo.',
  origemAcordo: (versao: string): string =>
    `Origem: D01 · Extratos do acordo · versão do cenário ${versao}`,
  abrir: 'Ler acordo e evidência',
  fechar: 'Fechar detalhe',
  detalhe: 'Extrato do acordo',
  sintetico: 'Documento sintético',
  disponibilidadeAcordo: (instante: string): string =>
    `Fonte canônica conhecida na abertura E00. Disponível em ${instante} (Nova York).`,
  carregando: 'Carregando o extrato local…',
  falha:
    'Não foi possível carregar o extrato. Feche o detalhe e tente novamente.',

  campusCena: {
    titulo: 'Mapa esquemático do campus',
    legenda: 'Representação esquemática',
    ocultarMapa: 'Ocultar mapa do campus',
    mostrarMapa: 'Mostrar mapa do campus',
    codigoUm01: 'UM-01',
    pinoUm01Separador: ' — janela de alerta: ',
    pinoUm01Nome: (rotulo: string): string =>
      `UM-01 — janela de alerta: ${rotulo}`,
    pinoAcordo: 'Acordo · 2 obrigações',
    listaTitulo: 'Pontos do campus',
    destacarUm01Lista: 'Destacar UM-01 na lista',
    abrirAcordoLista: 'Abrir o acordo pela lista',
  },

  rodape: {
    cenario: 'Cenário',
  },
} as const;
