// =========================================================================
// HISTÓRICO DE PRODUTOS DE BAR & CONSUMAÇÃO — HUNTER CLUB
// Zerado (sem histórico legado de terceiros) — utiliza apenas dados reais do PDV
// =========================================================================

export interface HistoricoProdutoAnual {
  '2022': number;
  '2023': number;
  '2024': number;
  '2025': number;
  '2026': number;
  total: number;
}

export interface HistoricoProdutoMensal {
  m1: number;
  m2: number;
  m3: number;
  m4: number;
  m5: number;
  m6: number;
  m7: number;
  m8: number;
  m9: number;
  m10: number;
  m11: number;
  m12: number;
  total: number;
}

export interface HistoricoProdutoDiaSemana {
  seg: number;
  ter: number;
  qua: number;
  qui: number;
  sex: number;
  sab: number;
  dom: number;
  total: number;
}

export interface ItemHistoricoProduto {
  nomeOriginal: string;
  categoria: string;
  anual: HistoricoProdutoAnual;
  mensal: HistoricoProdutoMensal;
  diasSemana: HistoricoProdutoDiaSemana;
}

export const HISTORICO_PRODUTOS_BAR: ItemHistoricoProduto[] = [];

export const MESES_NOMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export function normalizarNome(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buscarHistoricoProduto(nomeProduto: string): ItemHistoricoProduto | undefined {
  const norm = normalizarNome(nomeProduto);
  if (!norm || HISTORICO_PRODUTOS_BAR.length === 0) return undefined;

  let found = HISTORICO_PRODUTOS_BAR.find(h => normalizarNome(h.nomeOriginal) === norm);
  if (found) return found;

  const clean = norm.replace(/\b(350ml|500ml|280ml|330ml|lata|long neck)\b/gi, '').trim();
  found = HISTORICO_PRODUTOS_BAR.find(h => {
    const cleanH = normalizarNome(h.nomeOriginal).replace(/\b(350ml|500ml|280ml|330ml|lata|long neck)\b/gi, '').trim();
    return cleanH === clean;
  });
  if (found) return found;

  found = HISTORICO_PRODUTOS_BAR.find(h => {
    const normH = normalizarNome(h.nomeOriginal);
    return (normH.includes(clean) || clean.includes(normH)) && clean.length >= 4;
  });

  return found;
}

export interface MetricasEstoqueSazonal {
  mesNumero: number;
  mesNome: string;
  totalHistorico5Anos: number;
  mediaMensal: number;
  estoqueMinimoSemanal: number;
  estoqueMaximoMensal: number;
}

export function getMetricasEstoqueSazonal(
  nomeProduto: string,
  mes: number = new Date().getMonth() + 1,
  defaultMin: number = 0,
  defaultMax: number = 0
): MetricasEstoqueSazonal {
  const hist = buscarHistoricoProduto(nomeProduto);
  const mIndex = Math.max(1, Math.min(12, mes));
  const key = `m${mIndex}` as keyof HistoricoProdutoMensal;
  const mesNome = MESES_NOMES[mIndex - 1];

  const total5y = hist?.mensal ? (hist.mensal[key] || 0) : 0;
  const mediaMensal = Number((total5y / 5).toFixed(1));

  let maxMensal = Math.ceil(mediaMensal);
  let minSemanal = Math.ceil(mediaMensal / 4.33);

  if (total5y === 0 && (!hist || hist.anual?.total === 0)) {
    minSemanal = defaultMin || 0;
    maxMensal = defaultMax || 0;
  }

  if (maxMensal < minSemanal) {
    maxMensal = minSemanal;
  }

  return {
    mesNumero: mIndex,
    mesNome,
    totalHistorico5Anos: total5y,
    mediaMensal,
    estoqueMinimoSemanal: minSemanal,
    estoqueMaximoMensal: maxMensal
  };
}

export function getTodosMesesEstoque(
  nomeProduto: string,
  defaultMin: number = 0,
  defaultMax: number = 0
): Record<number, MetricasEstoqueSazonal> {
  const result: Record<number, MetricasEstoqueSazonal> = {};
  for (let m = 1; m <= 12; m++) {
    result[m] = getMetricasEstoqueSazonal(nomeProduto, m, defaultMin, defaultMax);
  }
  return result;
}

export function getDemandaPorDiaSemana(nomeProduto: string): {
  qua: number;
  qui: number;
  sex: number;
  sab: number;
  dom: number;
  totalSemana: number;
} {
  const hist = buscarHistoricoProduto(nomeProduto);
  if (!hist || !hist.diasSemana) {
    return { qua: 0, qui: 0, sex: 0, sab: 0, dom: 0, totalSemana: 0 };
  }

  const d = hist.diasSemana;
  const tercaParte = (d.ter || 0) * 0.5;
  const qua = Math.round(((d.qua || 0) + tercaParte) / 5 / 52);
  const qui = Math.round(((d.qui || 0) + tercaParte) / 5 / 52);
  const sex = Math.round((d.sex || 0) / 5 / 52);
  const sab = Math.round((d.sab || 0) / 5 / 52);
  const dom = Math.round(((d.dom || 0) + (d.seg || 0)) / 5 / 52);

  return {
    qua,
    qui,
    sex,
    sab,
    dom,
    totalSemana: qua + qui + sex + sab + dom
  };
}
