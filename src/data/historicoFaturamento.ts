/**
 * HISTÓRICO DE FATURAMENTO — HUNTER CLUB
 * Zerado (sem histórico legado de outros estabelecimentos).
 * Mantém a estrutura tipada para refletir exclusivamente os dados reais do Hunter Club.
 */

export interface MesHistorico {
  mesNumero: number;
  mesNome: string;
  mesAbrev: string;
  faturamento2022: number;
  faturamento2023: number;
  faturamento2024: number | null;
  faturamento2025: number;
  faturamento2026: number;
  is2026Projecao?: boolean;
  is2026ComplementadoPDV?: boolean;
  obs?: string;
}

export interface AnoResumo {
  ano: number | string;
  faturamentoTotal: number;
  crescimentoPercentual: number | null;
  variacaoValor: number | null;
  nota?: string;
}

export interface ComposicaoAnualItem {
  ano: number | string;
  entradas: number;
  barEProdutos: number;
  totalClassificado: number;
  participacaoEntradasPct: number;
  participacaoBarPct: number;
  nota?: string;
}

export interface MesCategoriaHistorico {
  mesNumero: number;
  mesNome: string;
  mesAbrev: string;
  entradas: {
    2022: number;
    2023: number;
    2024: number | null;
    2025: number;
    2026: number | null;
  };
  bar: {
    2022: number;
    2023: number;
    2024: number | null;
    2025: number;
    2026: number | null;
  };
  pdv2026?: {
    informado: number;
    trintaPct: number;
  };
  totalGeralAjustado: {
    2022: number;
    2023: number;
    2024: number | null;
    2025: number;
    2026: number;
  };
}

const MESES_BASE = [
  { mesNumero: 1, mesNome: 'Janeiro', mesAbrev: 'Jan' },
  { mesNumero: 2, mesNome: 'Fevereiro', mesAbrev: 'Fev' },
  { mesNumero: 3, mesNome: 'Março', mesAbrev: 'Mar' },
  { mesNumero: 4, mesNome: 'Abril', mesAbrev: 'Abr' },
  { mesNumero: 5, mesNome: 'Maio', mesAbrev: 'Mai' },
  { mesNumero: 6, mesNome: 'Junho', mesAbrev: 'Jun' },
  { mesNumero: 7, mesNome: 'Julho', mesAbrev: 'Jul' },
  { mesNumero: 8, mesNome: 'Agosto', mesAbrev: 'Ago' },
  { mesNumero: 9, mesNome: 'Setembro', mesAbrev: 'Set' },
  { mesNumero: 10, mesNome: 'Outubro', mesAbrev: 'Out' },
  { mesNumero: 11, mesNome: 'Novembro', mesAbrev: 'Nov' },
  { mesNumero: 12, mesNome: 'Dezembro', mesAbrev: 'Dez' }
];

export const HISTORICO_MESES: MesHistorico[] = MESES_BASE.map(m => ({
  ...m,
  faturamento2022: 0,
  faturamento2023: 0,
  faturamento2024: 0,
  faturamento2025: 0,
  faturamento2026: 0
}));

export const HISTORICO_ANOS: AnoResumo[] = [
  { ano: 2022, faturamentoTotal: 0, crescimentoPercentual: null, variacaoValor: null, nota: 'Sem registros históricos no Hunter Club' },
  { ano: 2023, faturamentoTotal: 0, crescimentoPercentual: 0, variacaoValor: 0, nota: 'Sem registros históricos no Hunter Club' },
  { ano: 2024, faturamentoTotal: 0, crescimentoPercentual: 0, variacaoValor: 0, nota: 'Sem registros históricos no Hunter Club' },
  { ano: 2025, faturamentoTotal: 0, crescimentoPercentual: 0, variacaoValor: 0, nota: 'Sem registros históricos no Hunter Club' },
  { ano: '2026', faturamentoTotal: 0, crescimentoPercentual: 0, variacaoValor: 0, nota: 'Aguardando fechamentos do Hunter Club' }
];

export const COMPOSICAO_ANUAL: ComposicaoAnualItem[] = [
  { ano: 2022, entradas: 0, barEProdutos: 0, totalClassificado: 0, participacaoEntradasPct: 0, participacaoBarPct: 0 },
  { ano: 2023, entradas: 0, barEProdutos: 0, totalClassificado: 0, participacaoEntradasPct: 0, participacaoBarPct: 0 },
  { ano: 2024, entradas: 0, barEProdutos: 0, totalClassificado: 0, participacaoEntradasPct: 0, participacaoBarPct: 0 },
  { ano: 2025, entradas: 0, barEProdutos: 0, totalClassificado: 0, participacaoEntradasPct: 0, participacaoBarPct: 0 },
  { ano: 2026, entradas: 0, barEProdutos: 0, totalClassificado: 0, participacaoEntradasPct: 0, participacaoBarPct: 0 }
];

export const HISTORICO_CATEGORIAS_MES: MesCategoriaHistorico[] = MESES_BASE.map(m => ({
  ...m,
  entradas: { 2022: 0, 2023: 0, 2024: 0, 2025: 0, 2026: 0 },
  bar: { 2022: 0, 2023: 0, 2024: 0, 2025: 0, 2026: 0 },
  totalGeralAjustado: { 2022: 0, 2023: 0, 2024: 0, 2025: 0, 2026: 0 }
}));

export const BALCAO_PDV_2026_DETALHE = {
  regra: 'Dados reais do Balcão PDV Hunter Club',
  meses: [] as Array<{ mes: string; informado: number; percentual: number; valor30Pct: number }>,
  totalInformado: 0,
  totalDistribuido30Pct: 0,
  acertoOperacionalAvulso: 0
};

export const METADADOS_HISTORICO = {
  ultimaAtualizacao: new Date().toISOString(),
  totalAnos: 0,
  faturamentoAcumuladoTotal: 0,
  proporcaoMixHistorico: {
    entradasPercentual: 0,
    barPercentual: 0,
    regra: 'Aguardando primeiros fechamentos de caixa do Hunter Club'
  },
  melhorAno: {
    ano: '—',
    valor: 0,
    crescimentoVsAnterior: '0%'
  },
  melhoresMesesHistorico: [] as Array<{ mesAno: string; valor: number; destaque: string }>,
  regrasAplicadas2026: [
    'Histórico consolidado apenas com dados reais registrados no Hunter Club.'
  ]
};

export function formatarBRL(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || isNaN(valor)) return 'N/D';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarNumeroBRL(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || isNaN(valor)) return 'N/D';
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function getChartDataMesAMes() {
  return HISTORICO_MESES.map(m => ({
    mes: m.mesAbrev,
    '2022': m.faturamento2022,
    '2023': m.faturamento2023,
    '2024': m.faturamento2024 ?? 0,
    '2025': m.faturamento2025,
    '2026 Ajustado': m.faturamento2026
  }));
}

export function getChartDataCrescimentoAnual() {
  return HISTORICO_ANOS.map(a => ({
    ano: String(a.ano).replace(' (Ajustado)', '*'),
    faturamento: a.faturamentoTotal,
    crescimento: a.crescimentoPercentual || 0
  }));
}

export function getChartDataEntradasVsBar() {
  return COMPOSICAO_ANUAL.map(item => ({
    ano: String(item.ano),
    entradas: item.entradas,
    bar: item.barEProdutos,
    total: item.totalClassificado,
    participacaoEntradas: item.participacaoEntradasPct,
    participacaoBar: item.participacaoBarPct
  }));
}

export function getChartDataMesAMesEntradasBar(ano: '2022' | '2023' | '2024' | '2025' | '2026') {
  return HISTORICO_CATEGORIAS_MES.map(m => ({
    mes: m.mesAbrev,
    entradas: m.entradas[ano] ?? 0,
    bar: m.bar[ano] ?? 0,
    totalGeral: m.totalGeralAjustado[ano] ?? 0
  }));
}

export interface DiaSemanaFaturamento {
  diaId: 'qua' | 'qui' | 'sex' | 'sab' | 'dom';
  diaNome: string;
  diaAbrev: string;
  diaNum: number;
  f2022: number;
  f2023: number;
  f2024: number;
  f2025: number;
  f2026: number;
  p2022: number;
  p2023: number;
  p2024: number;
  p2025: number;
  p2026: number;
  eventoEquivalente: string;
  correlacaoTema: string;
  perfil: string;
}

export const CORRELACOES_TEMAS = {
  qua: { eventoPrincipal: 'KARALHOKE', descricao: 'Programação oficial de quarta-feira do Hunter Club.' },
  qui: { eventoPrincipal: 'QUINTAS INTENÇÕES', descricao: 'Programação oficial de quinta-feira do Hunter Club.' },
  sex: { eventoPrincipal: 'SEXTA HOT', descricao: 'Programação oficial de sexta-feira do Hunter Club.' },
  sab: { eventoPrincipal: 'CLUBE DOS CUECAS', descricao: 'Programação oficial de sábado do Hunter Club.' },
  dom: { eventoPrincipal: 'DOMINGAYRA', descricao: 'Programação oficial de domingo do Hunter Club.' }
};

export const HISTORICO_DIAS_SEMANA: DiaSemanaFaturamento[] = [
  { diaId: 'qua', diaNome: 'Quarta-feira', diaAbrev: 'Qua', diaNum: 3, f2022: 0, f2023: 0, f2024: 0, f2025: 0, f2026: 0, p2022: 0, p2023: 0, p2024: 0, p2025: 0, p2026: 0, eventoEquivalente: 'KARALHOKE', correlacaoTema: 'Tema Musical', perfil: 'Maduros' },
  { diaId: 'qui', diaNome: 'Quinta-feira', diaAbrev: 'Qui', diaNum: 4, f2022: 0, f2023: 0, f2024: 0, f2025: 0, f2026: 0, p2022: 0, p2023: 0, p2024: 0, p2025: 0, p2026: 0, eventoEquivalente: 'QUINTAS INTENÇÕES', correlacaoTema: 'Tema Ursos', perfil: 'Misto' },
  { diaId: 'sex', diaNome: 'Sexta-feira', diaAbrev: 'Sex', diaNum: 5, f2022: 0, f2023: 0, f2024: 0, f2025: 0, f2026: 0, p2022: 0, p2023: 0, p2024: 0, p2025: 0, p2026: 0, eventoEquivalente: 'SEXTA HOT', correlacaoTema: 'Tema Bingo', perfil: 'Maduros' },
  { diaId: 'sab', diaNome: 'Sábado', diaAbrev: 'Sáb', diaNum: 6, f2022: 0, f2023: 0, f2024: 0, f2025: 0, f2026: 0, p2022: 0, p2023: 0, p2024: 0, p2025: 0, p2026: 0, eventoEquivalente: 'CLUBE DOS CUECAS', correlacaoTema: 'Tema Balada', perfil: 'Jovens' },
  { diaId: 'dom', diaNome: 'Domingo', diaAbrev: 'Dom', diaNum: 0, f2022: 0, f2023: 0, f2024: 0, f2025: 0, f2026: 0, p2022: 0, p2023: 0, p2024: 0, p2025: 0, p2026: 0, eventoEquivalente: 'DOMINGAYRA', correlacaoTema: 'Tema Balada', perfil: 'Jovens' }
];

export interface DiaSemanaEntradasBarItem {
  dia: string;
  entradas: number;
  bar: number;
  total: number;
}

const ZERO_DIAS_ENTRADAS_BAR: DiaSemanaEntradasBarItem[] = [
  { dia: 'Qua', entradas: 0, bar: 0, total: 0 },
  { dia: 'Qui', entradas: 0, bar: 0, total: 0 },
  { dia: 'Sex', entradas: 0, bar: 0, total: 0 },
  { dia: 'Sáb', entradas: 0, bar: 0, total: 0 },
  { dia: 'Dom', entradas: 0, bar: 0, total: 0 }
];

export const HISTORICO_DIAS_ENTRADAS_BAR: Record<'2022' | '2023' | '2024' | '2025' | '2026', DiaSemanaEntradasBarItem[]> = {
  '2022': ZERO_DIAS_ENTRADAS_BAR,
  '2023': ZERO_DIAS_ENTRADAS_BAR,
  '2024': ZERO_DIAS_ENTRADAS_BAR,
  '2025': ZERO_DIAS_ENTRADAS_BAR,
  '2026': ZERO_DIAS_ENTRADAS_BAR
};

const ZERO_MEDIA_NOITE = (temaPrincipal: string, faixaPrecoIngressoSugerida: string) => ({
  diasApurados: 0,
  faturamentoTotal: 0,
  mediaPorNoite: 0,
  publicoTotal: 0,
  mediaPublicoPorNoite: 0,
  ticketMedio: 0,
  fatiaPercentualFaturamento: 0,
  fatiaPercentualPublico: 0,
  temaPrincipal,
  faixaPrecoIngressoSugerida
});

export const MEDIAS_NOITE_2026 = {
  quarta: ZERO_MEDIA_NOITE('KARALHOKE', 'R$ 40 - R$ 50'),
  quinta: ZERO_MEDIA_NOITE('QUINTAS INTENÇÕES', 'R$ 40 - R$ 50'),
  sexta: ZERO_MEDIA_NOITE('SEXTA HOT', 'R$ 50 - R$ 60'),
  sabado: ZERO_MEDIA_NOITE('CLUBE DOS CUECAS', 'R$ 50 - R$ 60'),
  domingo: ZERO_MEDIA_NOITE('DOMINGAYRA', 'R$ 50 - R$ 60')
};

export const METAS_DIARIAS_CRESCIMENTO_30: Record<number, {
  diaNome: string;
  diaKey: string;
  tema: string;
  faturamentoBase: number;
  metaFinanceira: number;
  publicoBase: number;
  metaClientes: number;
  novos: number;
  membros: number;
  balcao: number;
  promo: number;
  vip: number;
  site: number;
  ticketMedioEsperado: number;
}> = {
  0: { diaNome: 'Domingo', diaKey: 'domingo', tema: 'DOMINGAYRA', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  1: { diaNome: 'Segunda-feira', diaKey: 'segunda', tema: 'SEGUNDONA', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  2: { diaNome: 'Terça-feira', diaKey: 'terca', tema: 'RELAXXX', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  3: { diaNome: 'Quarta-feira', diaKey: 'quarta', tema: 'KARALHOKE', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  4: { diaNome: 'Quinta-feira', diaKey: 'quinta', tema: 'QUINTAS INTENÇÕES', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  5: { diaNome: 'Sexta-feira', diaKey: 'sexta', tema: 'SEXTA HOT', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 },
  6: { diaNome: 'Sábado', diaKey: 'sabado', tema: 'CLUBE DOS CUECAS', faturamentoBase: 0, metaFinanceira: 0, publicoBase: 0, metaClientes: 0, novos: 0, membros: 0, balcao: 0, promo: 0, vip: 0, site: 0, ticketMedioEsperado: 0 }
};

export interface MetaInteligenteResult {
  mesNumero: number;
  ano: number;
  diasNoMes: { quartas: number; quintas: number; sextas: number; sabados: number; domingos: number };
  metaBaseFaturamento: number;
  sazonalidadeFator: number;
  sazonalidadeDescricao: string;
  metaSugeridaFaturamento: number;
  metaSugeridaClientes: number;
  ticketMedioEsperado: number;
  metaDiariaSugerida: {
    quarta: number;
    quinta: number;
    sexta: number;
    sabado: number;
    domingo: number;
  };
  participacaoEsperada: {
    entradasValor: number;
    barValor: number;
  };
  distribuicaoDias: {
    quarta: { percentual: number; metaTotal: number; metaPorNoite: number; publicoEsperadoNoite: number };
    quinta: { percentual: number; metaTotal: number; metaPorNoite: number; publicoEsperadoNoite: number };
    sexta: { percentual: number; metaTotal: number; metaPorNoite: number; publicoEsperadoNoite: number };
    sabado: { percentual: number; metaTotal: number; metaPorNoite: number; publicoEsperadoNoite: number };
    domingo: { percentual: number; metaTotal: number; metaPorNoite: number; publicoEsperadoNoite: number };
  };
}

export function calcularMetaInteligenteMes(mesNumero: number, ano: number = 2026): MetaInteligenteResult {
  const ultimoDia = new Date(ano, mesNumero, 0).getDate();
  const contagemDias = { quartas: 0, quintas: 0, sextas: 0, sabados: 0, domingos: 0 };

  for (let dia = 1; dia <= ultimoDia; dia++) {
    const d = new Date(ano, mesNumero - 1, dia).getDay();
    if (d === 3) contagemDias.quartas++;
    if (d === 4) contagemDias.quintas++;
    if (d === 5) contagemDias.sextas++;
    if (d === 6) contagemDias.sabados++;
    if (d === 0) contagemDias.domingos++;
  }

  const zeroDist = { percentual: 0, metaTotal: 0, metaPorNoite: 0, publicoEsperadoNoite: 0 };

  return {
    mesNumero,
    ano,
    diasNoMes: contagemDias,
    metaBaseFaturamento: 0,
    sazonalidadeFator: 1,
    sazonalidadeDescricao: 'Aguardando histórico do Hunter Club',
    metaSugeridaFaturamento: 0,
    metaSugeridaClientes: 0,
    ticketMedioEsperado: 0,
    metaDiariaSugerida: { quarta: 0, quinta: 0, sexta: 0, sabado: 0, domingo: 0 },
    participacaoEsperada: { entradasValor: 0, barValor: 0 },
    distribuicaoDias: {
      quarta: zeroDist,
      quinta: zeroDist,
      sexta: zeroDist,
      sabado: zeroDist,
      domingo: zeroDist
    }
  };
}

export function getChartDataFaturamentoDias() {
  return HISTORICO_DIAS_SEMANA.map(d => ({
    dia: d.diaAbrev,
    '2022': d.f2022,
    '2023': d.f2023,
    '2024': d.f2024,
    '2025': d.f2025,
    '2026': d.f2026
  }));
}

export function getChartDataPublicoDias() {
  return HISTORICO_DIAS_SEMANA.map(d => ({
    dia: d.diaAbrev,
    '2022': d.p2022,
    '2023': d.p2023,
    '2024': d.p2024,
    '2025': d.p2025,
    '2026': d.p2026
  }));
}

export function getChartDataEntradasBarDia(ano: '2022' | '2023' | '2024' | '2025' | '2026') {
  return HISTORICO_DIAS_ENTRADAS_BAR[ano] || [];
}

export interface TipoIngressoDiaItem {
  dia: string;
  balcao: number;
  promo: number;
  vip: number;
  site: number;
  aConferir: number;
  total: number;
}

const ZERO_TIPOS_INGRESSO_DIA: TipoIngressoDiaItem[] = [
  { dia: 'Qua', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { dia: 'Qui', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { dia: 'Sex', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { dia: 'Sáb', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { dia: 'Dom', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 }
];

export const HISTORICO_TIPOS_INGRESSO_POR_ANO: Record<'2022' | '2023' | '2024' | '2025' | '2026', TipoIngressoDiaItem[]> = {
  '2022': ZERO_TIPOS_INGRESSO_DIA,
  '2023': ZERO_TIPOS_INGRESSO_DIA,
  '2024': ZERO_TIPOS_INGRESSO_DIA,
  '2025': ZERO_TIPOS_INGRESSO_DIA,
  '2026': ZERO_TIPOS_INGRESSO_DIA
};

export const RESUMO_ANUAL_TIPOS_INGRESSO = [
  { ano: '2022', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { ano: '2023', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { ano: '2024', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { ano: '2025', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 },
  { ano: '2026', balcao: 0, promo: 0, vip: 0, site: 0, aConferir: 0, total: 0 }
];

export const PARTICIPACAO_CANAIS_2026 = {
  balcao: { total: 0, percentual: 0, descricao: 'Portaria / Recepção direta' },
  site: { total: 0, percentual: 0, descricao: 'Vendas Antecipadas pelo Site' },
  vip: { total: 0, percentual: 0, descricao: 'Cortesias e Convidados VIP' },
  promo: { total: 0, percentual: 0, descricao: 'Promoções, Listas e Descontos' },
  promocional: { total: 0, percentual: 0, descricao: 'Promoções, Listas e Descontos' },
  anulados: { total: 0, descricao: 'Sem registros anulados' },
  totalGeral: 0
};

export const METAS_PROPORCIONAIS_TIPOS_2026 = {
  quarta: { balcao: 0, promo: 0, vip: 0, site: 0, novos: 0, membros: 0, total: 0, metaFinanceira: 0 },
  quinta: { balcao: 0, promo: 0, vip: 0, site: 0, novos: 0, membros: 0, total: 0, metaFinanceira: 0 },
  sexta: { balcao: 0, promo: 0, vip: 0, site: 0, novos: 0, membros: 0, total: 0, metaFinanceira: 0 },
  sabado: { balcao: 0, promo: 0, vip: 0, site: 0, novos: 0, membros: 0, total: 0, metaFinanceira: 0 },
  domingo: { balcao: 0, promo: 0, vip: 0, site: 0, novos: 0, membros: 0, total: 0, metaFinanceira: 0 }
};

export function getChartDataTiposIngressosAnual() {
  return RESUMO_ANUAL_TIPOS_INGRESSO.map(r => ({
    ano: r.ano,
    'Balcão': r.balcao,
    'Site / Online': r.site,
    'VIP / Cortesia': r.vip,
    'Promocional': r.promo
  }));
}

export function getChartDataTiposIngressosDia(ano: '2022' | '2023' | '2024' | '2025' | '2026') {
  return HISTORICO_TIPOS_INGRESSO_POR_ANO[ano] || [];
}

export const TICKETS_MEDIOS_5_ANOS = {
  ticketMedioEntrada: 0,
  ticketMedioConsumo: 0,
  ticketMedioGeral: 0,
  totalFaturamento5Anos: 0,
  totalPublico5Anos: 0,
  totalEntradas5Anos: 0,
  totalBar5Anos: 0
};

export interface MetaMesSazonal {
  mesNumero: number;
  mesNome: string;
  mesAbrev: string;
  mediaFaturamento5Anos: number;
  metaFaturamento30: number;
  mediaPublico5Anos: number;
  metaClientes30: number;
  ticketMedioEsperado: number;
  pesoAnualPct: number;
}

export const METAS_FIXAS_MENSAIS: Record<number, number> = {
  1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0,
  7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0
};

export function getMetaFixaMes(mesNumero: number): number {
  return METAS_FIXAS_MENSAIS[mesNumero] ?? 0;
}

export const METAS_MENSAIS_SAZONAIS: MetaMesSazonal[] = MESES_BASE.map(m => ({
  ...m,
  mediaFaturamento5Anos: 0,
  metaFaturamento30: 0,
  mediaPublico5Anos: 0,
  metaClientes30: 0,
  ticketMedioEsperado: 0,
  pesoAnualPct: 0
}));

export interface TicketMedioMensal {
  mesNumero: number;
  mesNome: string;
  mesAbrev: string;
  ticketMedioEntrada: number;
  ticketMedioConsumo: number;
  ticketMedioGeral: number;
  mediaFaturamentoMensal: number;
  mediaPublicoMensal: number;
  mediaEntradasMensal: number;
  mediaConsumoMensal: number;
}

export const TICKETS_MEDIOS_MENSAIS_HISTORICO: TicketMedioMensal[] = MESES_BASE.map(m => ({
  ...m,
  ticketMedioEntrada: 0,
  ticketMedioConsumo: 0,
  ticketMedioGeral: 0,
  mediaFaturamentoMensal: 0,
  mediaPublicoMensal: 0,
  mediaEntradasMensal: 0,
  mediaConsumoMensal: 0
}));

export function getTicketsMediosMes(mesNumero?: number): TicketMedioMensal {
  const mes = mesNumero || (new Date().getMonth() + 1);
  const found = TICKETS_MEDIOS_MENSAIS_HISTORICO.find(m => m.mesNumero === mes);
  return found || TICKETS_MEDIOS_MENSAIS_HISTORICO[0];
}

export const ULTIMOS_12_MESES_HISTORICO: Array<{ mes: string; ano: number; mesNum: number; receita: number }> = [];

export const DIAS_SEMANA_FATURAMENTO_GRAFICO = [
  { dia: 'Quarta', faturamento: 0, tema: 'KARALHOKE' },
  { dia: 'Quinta', faturamento: 0, tema: 'QUINTAS INTENÇÕES' },
  { dia: 'Sexta', faturamento: 0, tema: 'SEXTA HOT' },
  { dia: 'Sábado', faturamento: 0, tema: 'CLUBE DOS CUECAS' },
  { dia: 'Domingo', faturamento: 0, tema: 'DOMINGAYRA' }
];

export interface EventoTopHistorico {
  name: string;
  diaSemana: string;
  total: number;
  edicoes: number;
  mediaTotal: number;
  clientes: number;
  mediaClientes: number;
  ticketMedio: number;
}

// Sem histórico legado — exibe apenas eventos reais registrados no Hunter Club
export const TOP_10_EVENTOS_OFICIAIS: EventoTopHistorico[] = [];

export const TOP_5_EVENTOS_OFICIAIS: EventoTopHistorico[] = [];

export interface MesMeioPagamentoItem {
  mesNumero: number;
  mesNome: string;
  mesAbrev: string;
  credito: number;
  debito: number;
  pix: number;
  dinheiro: number;
  siteAntecipado: number;
  totalMes: number;
  isFuturo?: boolean;
}

export interface AnoMeiosPagamentoData {
  ano: '2022' | '2023' | '2024' | '2025' | '2026';
  meses: MesMeioPagamentoItem[];
  totais: {
    credito: number;
    debito: number;
    pix: number;
    dinheiro: number;
    siteAntecipado: number;
    totalGeral: number;
  };
  participacaoPct: {
    credito: number;
    debito: number;
    pix: number;
    dinheiro: number;
    siteAntecipado: number;
  };
  adiantamentosNaoDistribuidos?: number;
  observacoes?: string;
}

function makeZeroAnoMeiosPagamento(ano: '2022' | '2023' | '2024' | '2025' | '2026'): AnoMeiosPagamentoData {
  return {
    ano,
    meses: MESES_BASE.map(m => ({
      ...m,
      credito: 0,
      debito: 0,
      pix: 0,
      dinheiro: 0,
      siteAntecipado: 0,
      totalMes: 0
    })),
    totais: { credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, totalGeral: 0 },
    participacaoPct: { credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0 },
    observacoes: 'Sem registros históricos anteriores — aguardando lançamentos do Hunter Club.'
  };
}

export const HISTORICO_MEIOS_PAGAMENTO_POR_ANO: Record<'2022' | '2023' | '2024' | '2025' | '2026', AnoMeiosPagamentoData> = {
  '2022': makeZeroAnoMeiosPagamento('2022'),
  '2023': makeZeroAnoMeiosPagamento('2023'),
  '2024': makeZeroAnoMeiosPagamento('2024'),
  '2025': makeZeroAnoMeiosPagamento('2025'),
  '2026': makeZeroAnoMeiosPagamento('2026')
};

export const RESUMO_MEIOS_PAGAMENTO_5_ANOS = [
  { ano: '2022', credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, total: 0 },
  { ano: '2023', credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, total: 0 },
  { ano: '2024', credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, total: 0 },
  { ano: '2025', credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, total: 0 },
  { ano: '2026', credito: 0, debito: 0, pix: 0, dinheiro: 0, siteAntecipado: 0, total: 0 }
];

export const RANKING_MEIOS_PAGAMENTO_5_ANOS = [
  { posicao: 1, nome: 'Cartão de Crédito', total: 0, percentual: 0, cor: '#00bdae', descricao: 'Sem registros históricos.' },
  { posicao: 2, nome: 'Cartão de Débito', total: 0, percentual: 0, cor: '#3b82f6', descricao: 'Sem registros históricos.' },
  { posicao: 3, nome: 'Site / Antecipado', total: 0, percentual: 0, cor: '#a855f7', descricao: 'Sem registros históricos.' },
  { posicao: 4, nome: 'Dinheiro em Espécie', total: 0, percentual: 0, cor: '#10b981', descricao: 'Sem registros históricos.' },
  { posicao: 5, nome: 'PIX / Transferência', total: 0, percentual: 0, cor: '#F50080', descricao: 'Sem registros históricos.' }
];

export function getChartDataMeiosPagamentoAnual() {
  return RESUMO_MEIOS_PAGAMENTO_5_ANOS.map(r => ({
    ano: r.ano,
    'Crédito': r.credito,
    'Débito': r.debito,
    'PIX / Transf.': r.pix,
    'Dinheiro': r.dinheiro,
    'Site / Antecipado': Math.round(r.siteAntecipado),
    total: Math.round(r.total)
  }));
}

export function getChartDataMeiosPagamentoMesAMes(ano: '2022' | '2023' | '2024' | '2025' | '2026') {
  const dados = HISTORICO_MEIOS_PAGAMENTO_POR_ANO[ano];
  if (!dados) return [];
  return dados.meses.map(m => ({
    mes: m.mesAbrev,
    'Crédito': m.credito,
    'Débito': m.debito,
    'PIX / Transf.': m.pix,
    'Dinheiro': m.dinheiro,
    'Site / Antecipado': m.siteAntecipado,
    total: m.totalMes,
    isFuturo: m.isFuturo
  }));
}
