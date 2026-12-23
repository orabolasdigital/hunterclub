# Hunter Club — Relatório Completo do Design System (Dark Industrial Neon)

Documento de referência técnica e visual do Design System atual do **Hunter Club**, estruturado para servir como modelo importável em outros projetos.

---

## 1. Conceito e Identidade Visual

- **Nome do Preset**: `hunter-club-dark-industrial-neon`
- **Estética**: Dark Industrial Neon — alto contraste sobre superfícies escuras puras, com acentos em degradê Roxo Hunter → Lilás Elétrico → Rosa Hunter.
- **Direção de Uso**:
  - **Site Público & Painel Admin**: Dark Mode institucional (`#050505` / `#0D0D0D` / `#141414`).
  - **Balcão PDV**: Suporte a Dark Mode e Light Mode operacional (`#F4F5F7` / `#FFFFFF` com texto `#0F172A` e bordas `#E2E8F0` / `#F50080`).

---

## 2. Paleta de Cores (Tokens)

### Cores de Marca (Brand)
| Token | CSS Variable | Hex | Uso Principal |
|---|---|---|---|
| Hunter Pink (Primary) | `--hunter-pink` / `--theme-color-primary` | `#F50080` | CTAs primários, bordas ativas, destaques, abas ativas |
| Hunter Pink Hover | `--neon-fill-gradient-hover` | `#D4006E` | Hover de botões primários |
| Hunter Lilac (Secondary) | `--hunter-lilac` / `--theme-color-secondary` | `#A855F7` | Botões secundários, acentos, bordas hover |
| Hunter Lilac Light | `--hunter-lilac-light` | `#C084FC` | Início de gradientes de título, ícones de destaque |
| Hunter Purple | `--hunter-purple` | `#4934A6` | Profundidade, degradês institucionais, glow suave |

### Superfícies & Neutros (Dark Mode)
| Token | CSS Variable | Hex | Uso Principal |
|---|---|---|---|
| Background Primary | `--background` / `--theme-bg-primary` | `#050505` | Fundo global das páginas |
| Background Secondary | `--background-secondary` | `#0D0D0D` | Seções alternadas e áreas profundas |
| Surface / Card | `--surface` / `--theme-bg-secondary` | `#141414` | Cards, boxes, modais, inputs |
| Panel Dark Surface | — | `#0A0A0A` | Containers do Painel Administrativo |
| Border Neutral | `--border` / `--theme-color-lines` | `#242424` | Bordas de cards, divisores, inputs (`rgba(255,255,255,0.10)`) |
| Text Primary | `--text-primary` / `--theme-text-primary` | `#FAFAFA` | Títulos e textos principais |
| Text Secondary / Muted | `--text-secondary` / `--theme-text-secondary` | `#A3A3A3` | Descrições, labels, metadados |

### Cores Semânticas & Programação (Eventos HOTBAR)
| Token | CSS Variable | Hex | Significado |
|---|---|---|---|
| Success | `--color-hunter-success` | `#22C55E` | Confirmações, status ativo, WhatsApp (`#25D366`) |
| Warning / Amber | `--hotbar-naked` | `#EAB308` | HOTBAR NAKED (Sexta) / alertas |
| Danger / Error | — | `#EF4444` | Erros, exclusões, caixa fechado |
| HOTBAR Climax (Quinta) | `--hotbar-climax` | `#A855F7` | Lilás elétrico |
| HOTBAR Naked (Sexta) | `--hotbar-naked` | `#EAB308` | Âmbar intenso |
| HOTBAR Fetiche (Sábado) | `--hotbar-fetiche` | `#FF0080` | Rosa neon |
| HOTBAR Match (Domingo) | `--hotbar-match` | `#F97316` | Laranja vibrante |

---

## 3. Gradientes Oficiais

- **Brand Principal (`--gradient-brand`)**: `linear-gradient(90deg, #4934A6 0%, #A855F7 50%, #F50080 100%)`
- **Títulos do Painel**: `linear-gradient(90deg, #C084FC 0%, #F50080 50%, #A855F7 100%)` (via `bg-clip-text text-transparent`)
- **Secundário (`--gradient-secondary`)**: `linear-gradient(135deg, #4934A6 0%, #A855F7 100%)`
- **Superfície de Card (`--surface-box-gradient`)**: `linear-gradient(180deg, #141414 0%, #111111 100%)`
- **Event Tint (`--event-tint-gradient`)**: `linear-gradient(135deg, rgba(73, 52, 166, 0.35) 0%, rgba(168, 85, 247, 0.3) 50%, rgba(245, 0, 128, 0.3) 100%)`

---

## 4. Tipografia

### Google Fonts Import
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Barlow+Semi+Condensed:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600;1,700&display=swap" />
```

### Escala Tipográfica
| Papel | Família | Peso | Transformação | Tracking |
|---|---|---|---|---|
| Display / `H1` / `H2` / `H3` | `"Archivo Black", sans-serif` | `400` | `uppercase` | `-0.01em` |
| UI Labels / Botões / Navegação | `"Barlow Semi Condensed", sans-serif` | `600`–`800` | `uppercase` | `0.08em`–`0.15em` |
| Corpo de Texto / Descrições | `"Barlow Semi Condensed", sans-serif` | `400`–`500` | normal | normal |
| Monospace (URLs, Códigos, Timers) | `ui-monospace, monospace` | `600`–`700` | normal | normal |

---

## 5. Raios de Borda, Sombras e Elevação

- **Radius Small (`--radius-small`)**: `6px` (badges, chips compactos)
- **Radius Button (`--radius-button`)**: `8px` (botões quadrados com cantos suavemente arredondados — sem pílulas `9999px` em botões)
- **Radius Card (`--radius-card`)**: `10px` a `12px` (`rounded-lg` / `rounded-xl`)
- **Glow Botão Primário**: `0 2px 12px rgba(245, 0, 128, 0.25)` → Hover `0 4px 18px rgba(245, 0, 128, 0.40)`
- **Glow Hover de Card**: `0 4px 20px rgba(73, 52, 166, 0.25)` + borda `rgba(245, 0, 128, 0.60)`

---

## 6. Especificação de Componentes

- **Botão Primário**: Fundo `#F50080`, texto `#FAFAFA`, `radius: 8px`, sem borda, hover `#D4006E`, fonte `Barlow Semi Condensed` bold uppercase.
- **Botão Secundário**: Fundo `transparent`, borda `1px solid #A855F7`, texto `#FAFAFA`, `radius: 8px`, hover `rgba(168, 85, 247, 0.16)`.
- **Cards / Boxes**: Fundo `#141414` / `#0A0A0A`, borda `1px solid #242424` (`border-white/10`), `radius: 10px`, transição suave de elevação no hover.
- **Inputs & Selects**: Fundo `#141414` / `bg-black/50`, borda `1px solid rgba(255,255,255,0.15)`, foco `#F50080`, texto `#FAFAFA`.
- **Ícones**: Biblioteca **Phosphor Icons** (`@phosphor-icons/react` + `@phosphor-icons/web`), estilo padrão `outline` (e `fill` para status/cadeados/destaques).
- **Modais**: Backdrop `bg-black/85 backdrop-blur-md`, container `#0B070A` com barra superior de `6px` em gradiente brand (`from-[#C084FC] via-[#F50080] to-[#A855F7]`) e borda `border-[#F50080]/60`.

---

## 7. Modelo JSON Importável (Design Tokens)

```json
{
  "name": "Hunter Club — Dark Industrial Neon",
  "id": "hunter-club-dark-industrial-neon",
  "version": "1.0.0",
  "colors": {
    "brand": {
      "primary": "#F50080",
      "primaryHover": "#D4006E",
      "secondary": "#A855F7",
      "secondaryLight": "#C084FC",
      "purpleDeep": "#4934A6"
    },
    "surfaces": {
      "backgroundPrimary": "#050505",
      "backgroundSecondary": "#0D0D0D",
      "surface": "#141414",
      "panelSurface": "#0A0A0A",
      "border": "#242424"
    },
    "text": {
      "primary": "#FAFAFA",
      "secondary": "#A3A3A3"
    },
    "semantic": {
      "success": "#22C55E",
      "whatsapp": "#25D366",
      "warning": "#EAB308",
      "danger": "#EF4444",
      "accentOrange": "#F97316"
    }
  },
  "gradients": {
    "brand": "linear-gradient(90deg, #4934A6 0%, #A855F7 50%, #F50080 100%)",
    "heading": "linear-gradient(90deg, #C084FC 0%, #F50080 50%, #A855F7 100%)",
    "secondary": "linear-gradient(135deg, #4934A6 0%, #A855F7 100%)",
    "surface": "linear-gradient(180deg, #141414 0%, #111111 100%)"
  },
  "typography": {
    "googleFontsUrl": "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Barlow+Semi+Condensed:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600;1,700&display=swap",
    "display": "\"Archivo Black\", sans-serif",
    "ui": "\"Barlow Semi Condensed\", sans-serif",
    "body": "\"Barlow Semi Condensed\", sans-serif"
  },
  "radii": {
    "small": "6px",
    "button": "8px",
    "card": "10px",
    "modal": "12px"
  },
  "shadows": {
    "cardHover": "0 4px 20px rgba(73, 52, 166, 0.25)",
    "buttonPrimary": "0 2px 12px rgba(245, 0, 128, 0.25)",
    "buttonPrimaryHover": "0 4px 18px rgba(245, 0, 128, 0.40)"
  },
  "icons": {
    "library": "Phosphor Icons",
    "defaultStyle": "outline"
  }
}
```
