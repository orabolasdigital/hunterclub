import React from 'react';
import { Helmet } from 'react-helmet-async';
import { BRAND_LOGOS } from '../../data/assets';
import { CLUBE_SOHO_COMPANY_INFO } from '../../data/companyInfo';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
  ogTitle?: string;
  ogDescription?: string;
  noindex?: boolean;
  geoRegion?: string;
  geoPlacename?: string;
  geoPosition?: string;
  articlePublishedTime?: string;
  articleModifiedTime?: string;
  articleSection?: string;
  articleAuthor?: string;
  articleTags?: string[];
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  jsonLd,
  ogTitle,
  ogDescription,
  noindex = false,
  geoRegion,
  geoPlacename,
  geoPosition,
  articlePublishedTime,
  articleModifiedTime,
  articleSection,
  articleAuthor,
  articleTags,
}) => {
  const metaEnv = (import.meta as any).env || {};
  const defaultTitle =
    metaEnv.VITE_SEO_TITLE || 'Hunter Club | Sauna, Cruising Bar, Eventos e Massagens em São Paulo - SP';
  const defaultDesc =
    metaEnv.VITE_SEO_DESCRIPTION ||
    'Hunter Club no Setor Comercial Sul (SCS QD 5 Bloco A, Loja 18, Ed. Nicolas Caminha), São Paulo - SP. Aberto todos os dias a partir das 15h com eventos temáticos, DJs, Interativos, Karaokê, Bingo e Massagens.';
  const defaultKeywords =
    metaEnv.VITE_SEO_KEYWORDS ||
    'hunter club, hunter club brasilia, sauna gay brasilia, cruising bar brasilia, setor comercial sul df, clube dos cuecas, domingayra, sexta hot, karalhoke, relaxxx, segundona, quintas intenções, massagem masculina brasilia, dark room brasilia';
  const defaultImage = metaEnv.VITE_SEO_IMAGE || BRAND_LOGOS.squareColor;
  const siteOrigin =
    metaEnv.VITE_SEO_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://hunterclub.vercel.app');

  const activeTitle = title || defaultTitle;
  const activeDesc = description || defaultDesc;
  const activeKeywords = keywords || defaultKeywords;
  const rawImage = image || defaultImage;
  const activeImage = rawImage.startsWith('http')
    ? rawImage
    : `${siteOrigin}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`;

  const fullTitle =
    activeTitle === defaultTitle || activeTitle.toLowerCase().includes('hunter club')
      ? activeTitle
      : `${activeTitle} | Hunter Club`;
  const rawCanonical =
    url ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : siteOrigin);
  const canonicalUrl = rawCanonical.split('?')[0].split('#')[0];

  const finalOgTitle = ogTitle || fullTitle;
  const finalOgDescription = ogDescription || activeDesc;

  const defaultSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['NightClub', 'BarOrPub', 'LocalBusiness', 'EntertainmentBusiness', 'TouristAttraction'],
        '@id': `${siteOrigin}/#organization`,
        name: 'Hunter Club',
        alternateName: [
          'Hunter Club São Paulo',
          'Sauna Hunter Club',
          'Hunter Club DF',
          'Hunter Club Setor Comercial Sul',
        ],
        disambiguatingDescription:
          'O Hunter Club é uma sauna e cruising bar masculino exclusivo para homens maiores de 18 anos em São Paulo - SP (SCS QD 5 Bloco A, Loja 18, Ed. Nicolas Caminha), aberto todos os dias a partir das 15h com programação diária (Segundona, RELAXXX, Karalhoke, Quintas Intenções, Sexta Hot, Clube dos Cuecas e Domingayra), DJs, interativos, bar completo, dark room, cabines, glory holes, sling e serviço de massagens.',
        url: siteOrigin,
        telephone: '+5511921858990',
        logo: {
          '@type': 'ImageObject',
          url: BRAND_LOGOS.squareColor,
          caption: 'Hunter Club Logo',
        },
        image: [activeImage, BRAND_LOGOS.squareColor],
        description: activeDesc,
        priceRange: '$$',
        currenciesAccepted: 'BRL',
        paymentAccepted: 'Cash, Credit Card, Debit Card, PIX',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'SCS QD 5 BLOCO A | LOJA 18 | ED NICOLAS CAMINHA',
          addressLocality: 'São Paulo',
          addressRegion: 'DF',
          postalCode: '70305-919',
          addressCountry: 'BR',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -15.7975,
          longitude: -47.8898,
        },
        hasMap:
          'https://maps.google.com/?q=SCS+QD+5+Bloco+A+Loja+18+Ed+Nicolas+Caminha+Brasilia+DF+70305-919',
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Sunday', 'Monday', 'Tuesday'],
            opens: '15:00',
            closes: '22:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Wednesday', 'Thursday'],
            opens: '15:00',
            closes: '23:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Friday', 'Saturday'],
            opens: '15:00',
            closes: '23:59',
          },
        ],
        areaServed: [
          { '@type': 'AdministrativeArea', name: 'Setor Comercial Sul (SCS), São Paulo' },
          { '@type': 'AdministrativeArea', name: 'Asa Sul e Asa Norte, São Paulo' },
          { '@type': 'City', name: 'São Paulo' },
          { '@type': 'AdministrativeArea', name: 'Distrito Federal' },
          { '@type': 'Country', name: 'Brasil' },
        ],
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: 'Sauna, Cabines, Glory Holes, Dark Room e Sling', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Bar Completo e Happy Hour', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Karaokê e Bingo Recreativo', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'DJs Residentes e Boys Interativos', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Massagens (Relaxante, Desportiva, Esfoliante e Ventosas)', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Armários Individuais e Segurança', value: true },
        ],
        knowsAbout: [
          'Sauna gay e cruising bar em São Paulo - SP',
          'Eventos temáticos diários no Hunter Club',
          'DJs e Interativos em São Paulo',
          'Massagem masculina e ventosaterapia no Setor Comercial Sul',
          'Vida noturna LGBTQIA+ em São Paulo',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteOrigin}/#website`,
        url: siteOrigin,
        name: 'Hunter Club',
        publisher: {
          '@id': `${siteOrigin}/#organization`,
        },
        inLanguage: ['pt-BR', 'en'],
      },
      {
        '@type': 'FAQPage',
        '@id': `${siteOrigin}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Onde fica localizado o Hunter Club em São Paulo?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `O Hunter Club fica localizado no ${CLUBE_SOHO_COMPANY_INFO.enderecoMatriz}. Contato e informações via WhatsApp +55 61 98163-0364.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Quais são os dias, horários e valores de entrada do Hunter Club?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'O Hunter Club abre todos os dias a partir das 15h: Segunda (Segundona, 15h–22h), Terça (RELAXXX, 15h–22h), Quarta (Karalhoke, 15h–23h) e Quinta (Quintas Intenções, 15h–23h) por R$50 no balcão e R$40 antecipado pelo site; Sexta (Sexta Hot, 15h–00h), Sábado (Clube dos Cuecas, 15h–00h) e Domingo (Domingayra, 15h–22h) por R$60 no balcão e R$50 antecipado pelo site. Em feriados ou eventos especiais, os valores e horários podem mudar.',
            },
          },
          {
            '@type': 'Question',
            name: 'Quais tipos de massagem o Hunter Club oferece e quais os preços?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Oferecemos massagens a partir de R$120: Massagem Relaxante 30min (R$120), Massagem Desportiva 30min (R$120), Massagem Esfoliante 40min (R$120), Massagem com Ventosas 1 Grupo Muscular (R$120), Massagem Relaxante + Ventosas 40min (R$150) e Massagem com Ventosas 2 Grupos Musculares (R$150).',
            },
          },
          {
            '@type': 'Question',
            name: 'Quais são os eventos semanais do Hunter Club?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Segunda: Segundona (Karaokê + rodadas de cerveja e refri liberada 19h–20h); Terça: RELAXXX (Happy Hour 18h–20h); Quarta: Karalhoke (Happy Hour 18h–20h); Quinta: Quintas Intenções (Happy Hour 18h–20h); Sexta: Sexta Hot (Bingo Recreativo + interativo); Sábado: Clube dos Cuecas (DJ + Interativo); Domingo: Domingayra (DJ + Interativo).',
            },
          },
        ],
      },
    ],
  };

  const finalSchema = jsonLd
    ? Array.isArray(jsonLd)
      ? { '@context': 'https://schema.org', '@graph': jsonLd }
      : jsonLd['@context']
        ? jsonLd
        : { '@context': 'https://schema.org', ...jsonLd }
    : defaultSchema;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={activeDesc} />
      <meta name="keywords" content={activeKeywords} />
      <meta
        name="robots"
        content={
          noindex
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
        }
      />
      {!noindex && (
        <meta
          name="googlebot"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
      )}
      <link rel="canonical" href={canonicalUrl} />

      {/* Metadados Geográficos (GEO / Local SEO) */}
      <meta name="geo.region" content={geoRegion || 'BR-DF'} />
      <meta name="geo.placename" content={geoPlacename || 'São Paulo, Setor Comercial Sul, DF'} />
      <meta name="geo.position" content={geoPosition || '-15.7975;-47.8898'} />
      <meta name="ICBM" content={geoPosition ? geoPosition.replace(';', ', ') : '-15.7975, -47.8898'} />
      <meta name="language" content="Portuguese, English" />

      {/* Sinais para Motores de IA e Buscadores (GEO / LLMO) */}
      <meta name="author" content={articleAuthor || 'Hunter Club'} />
      <meta name="publisher" content="Hunter Club São Paulo" />
      <meta name="rating" content="adult" />
      <meta name="classification" content="Nightclub, Sauna, Cruising Bar, Adult Entertainment" />
      <link rel="alternate" hrefLang="pt-BR" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={finalOgTitle} />
      <meta property="og:description" content={finalOgDescription} />
      <meta property="og:image" content={activeImage} />
      <meta property="og:image:secure_url" content={activeImage} />
      <meta
        property="og:image:type"
        content={
          activeImage.endsWith('.png')
            ? 'image/png'
            : activeImage.endsWith('.webp')
              ? 'image/webp'
              : 'image/jpeg'
        }
      />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={finalOgTitle} />
      <meta property="og:site_name" content="Hunter Club" />
      <meta property="og:locale" content="pt_BR" />
      <meta property="og:locale:alternate" content="en_US" />
      {type === 'article' && articlePublishedTime && (
        <meta property="article:published_time" content={articlePublishedTime} />
      )}
      {type === 'article' && articleModifiedTime && (
        <meta property="article:modified_time" content={articleModifiedTime} />
      )}
      {type === 'article' && articleSection && (
        <meta property="article:section" content={articleSection} />
      )}
      {type === 'article' && articleAuthor && (
        <meta property="article:author" content={articleAuthor} />
      )}
      {type === 'article' &&
        Array.isArray(articleTags) &&
        articleTags.map((tag, idx) => (
          <meta key={`og-tag-${idx}`} property="article:tag" content={tag} />
        ))}

      {/* Twitter / X */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={finalOgTitle} />
      <meta name="twitter:description" content={finalOgDescription} />
      <meta name="twitter:image" content={activeImage} />

      {/* Structured Data (JSON-LD) para SEO, GEO e LLMs */}
      <script type="application/ld+json">{JSON.stringify(finalSchema)}</script>
    </Helmet>
  );
};
