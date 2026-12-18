export interface ClienteConsolidado {
  posicao: number;
  nome: string;
  email: string;
  whatsapp: string;
  gastoTotal: number;
  visitas: number;
  anos: string;
  voucherConsumoCode: string;
  voucherEntradaCode: string;
  crmDocId: string;
}

// Sem histórico legado — exibe apenas clientes reais registrados no Hunter Club
export const TOP_30_CLIENTES_CONSOLIDADOS: ClienteConsolidado[] = [];

export const TOP_10_CLIENTES_OFICIAIS: ClienteConsolidado[] = [];

export const TOP_5_CLIENTES_OFICIAIS: ClienteConsolidado[] = [];
