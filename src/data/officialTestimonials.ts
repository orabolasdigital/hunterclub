export interface TestimonialItem {
  id: string;
  order: number;
  name: string;
  role: string;
  stars: number;
  source: string;
  text: string;
  status?: string;
}

export const OFFICIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "dep_soho_01_batista_silva",
    order: 1,
    name: "Batista Silva",
    role: "Google • 7 meses atrás",
    stars: 5,
    source: "Google",
    text: "A sauna é bonita, excelente higienização dos quartos e espaços. Tem sauna seca e sauna molhada. Tem pessoas legais, adorei o karaokê, pessoas divertidas.",
    status: "Ativo",
  },
  {
    id: "dep_soho_02_helio_ribeiro",
    order: 2,
    name: "Helio Ribeiro",
    role: "Google • 5 avaliações",
    stars: 5,
    source: "Google",
    text: "Que ambiente incrível e seguro! O dono super carismático e acolhedor, funcionários receptivos e clientes simpáticos. Brilhante, parabéns!",
    status: "Ativo",
  },
  {
    id: "dep_soho_03_joeules_santos",
    order: 3,
    name: "Joeules Santos",
    role: "Local Guide • 27 avaliações",
    stars: 5,
    source: "Google",
    text: "DJs melhores que muitas baladas de São Paulo. Bebidas a um preço justo. Ambiente limpo e bonito.",
    status: "Ativo",
  },
  {
    id: "dep_soho_04_charles_mendes",
    order: 4,
    name: "Charles Mendes",
    role: "Google • Cliente Verificado",
    stars: 5,
    source: "Google",
    text: "A melhor sauna de São Paulo! O atendimento desde a recepção é uma experiência boa, o ambiente bem animado, os funcionários muito educados e tudo muito excelente, a cada dia estão melhorando!",
    status: "Ativo",
  },
  {
    id: "dep_soho_05_luan_luckas",
    order: 5,
    name: "Luan Luckas",
    role: "Google • 8 avaliações",
    stars: 5,
    source: "Google",
    text: "Lugar aconchegante e de muita liberdade! Drinks muito bem feitos e organização do espaço excepcional!",
    status: "Ativo",
  },
  {
    id: "dep_soho_06_noticiamundo",
    order: 6,
    name: "Noticiamundo",
    role: "Google • 8 meses atrás",
    stars: 5,
    source: "Google",
    text: "Ótimo lugar para se divertir com total privacidade, liberdade e conforto. Funcionários com bons atendimentos.",
    status: "Ativo",
  },
  {
    id: "dep_soho_07_alan_brito",
    order: 7,
    name: "Alan Brito",
    role: "Google • 7 avaliações",
    stars: 5,
    source: "Google",
    text: "Sauna maravilhosa, atendentes sempre atentos no balcão, bebidas e drinks sempre à disposição e limpeza sempre impecável. Recomendo!",
    status: "Ativo",
  },
  {
    id: "dep_soho_08_ulisses_martins",
    order: 8,
    name: "Ulisses Martins",
    role: "Google • Cliente Verificado",
    stars: 5,
    source: "Google",
    text: "Minha experiência na Soho foi a melhor, venho frequentemente e o atendimento é incrível. Com certeza vou voltar mais vezes.",
    status: "Ativo",
  },
];

const LEGACY_TESTIMONIAL_NAMES = new Set([
  "Rafael M.",
  "Lucas H.",
  "Gabriel S.",
  "Thiago R.",
  "Is",
  "Gilzo Cordeiro",
  "Túlio Vitor",
  "Marcos Carvalho",
  "Asdf A",
  "Ashwin",
  "Evaristo",
  "Marcelo Tchelo",
]);

export function isLegacyTestimonialsList(items: any[]): boolean {
  if (!Array.isArray(items) || items.length === 0) return true;
  return items.some((d) => {
    const name = String(d?.name || "").trim();
    const text = String(d?.text || "").toLowerCase();
    return (
      LEGACY_TESTIMONIAL_NAMES.has(name) ||
      text.includes("rg bar") ||
      text.includes("upgrade") ||
      text.includes("sampa")
    );
  });
}
