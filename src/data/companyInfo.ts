export const HUNTER_CLUB_COMPANY_INFO = {
  cnpj: '52.718.296/0001-84',
  cnpjTipo: 'Matriz',
  razaoSocial: 'Hunter Bar e Entretenimento LTDA',
  nomeFantasia: 'Hunter Club',
  situacaoCadastral: 'Ativa',
  dataAbertura: '01/01/2023',
  openingDateISO: '2023-01-01',
  porte: 'Microempresa (ME)',
  porteNaturezaJuridica: 'Microempresa (ME)',
  capitalSocial: '',
  cnaePrincipal: '93.29-8/01 — Discotecas, danceterias, salões de dança e similares',
  enderecoMatriz:
    'Avenida São João, 1570 — Loja 05, Santa Cecília, São Paulo/SP, CEP 01211-000',
  enderecoResumido: 'Av. São João, 1570 — Loja 05 • Santa Cecília, São Paulo/SP • CEP 01211-000',
  referencia: 'Próximo ao metrô Santa Cecília',
  email: 'hunterclubsp@gmail.com',
  whatsapp: '(11) 92185-8990',
  whatsappFormatted: '+55 11 92185-8990',
  whatsappDigits: '5511921858990',
  instagramHandle: '@hunterclubsp',
  xHandle: '@HunterbarSP',
  siteUrl: 'https://hunterclub.com.br',
  cidade: 'São Paulo',
  bairro: 'Santa Cecília',
  estado: 'SP',
  cep: '01211-000',
  tagline: 'HUNTER CLUB — DOIS AMBIENTES. INFINITAS CONEXÕES.',
  taglineCurta: 'HUNTER CLUB — MÚSICA, LIBERDADE E CONEXÃO.',
} as const;

// Alias mantido para compatibilidade com importações existentes
export const CLUBE_SOHO_COMPANY_INFO = HUNTER_CLUB_COMPANY_INFO;

export function resolveOfficialOpeningDate(savedDate?: string): string {
  const trimmed = (savedDate || '').trim();
  if (
    !trimmed ||
    trimmed === '2009-04-17' ||
    trimmed === '1999-04-25' ||
    trimmed === '2022-06-09' ||
    trimmed === '2020-01-01'
  ) {
    return HUNTER_CLUB_COMPANY_INFO.openingDateISO;
  }
  return trimmed;
}

export function calculateCompanyAgeYears(openingDate?: string): number {
  const source = resolveOfficialOpeningDate(openingDate);
  const today = new Date();

  let year = 2023;
  let month = 1;
  let day = 1;

  if (/^\d{4}-\d{2}-\d{2}$/.test(source)) {
    const [y, m, d] = source.split('-').map(Number);
    year = y;
    month = m;
    day = d;
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(source)) {
    const [d, m, y] = source.split('/').map(Number);
    year = y;
    month = m;
    day = d;
  } else {
    const parsed = new Date(source);
    if (!Number.isNaN(parsed.getTime())) {
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
    }
  }

  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  if (currentMonth < month || (currentMonth === month && currentDay < day)) {
    age--;
  }

  return Math.max(1, age);
}
