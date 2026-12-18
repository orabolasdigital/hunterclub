import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import {
  useThemeConfig,
  DEFAULT_THEME,
  HUNTER_CLUB_OFFICIAL_PRESET,
  ThemeConfig,
} from '../../contexts/ThemeContext';
import { adminDelete, adminList, adminSave } from '../../utils/adminApi';
import {
  Copy,
  Check,
  DownloadSimple,
  FileCode,
  Trash,
  ArrowRight,
  CheckCircle,
  WarningCircle,
  Code,
  Sparkle,
} from '@phosphor-icons/react';

interface ColorTokenSpec {
  name: string;
  token: string;
  cssVar: string;
  hex: string;
  usage: string;
}

const GOOGLE_FONTS_LINK =
  'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Barlow+Semi+Condensed:ital,wght@0,400;0,500;0,600;0,700;0,800;1,600&family=JetBrains+Mono:wght@400;600;700&display=swap';

function buildDesignSystemTokensJson(theme: ThemeConfig) {
  return {
    $schema: 'https://tr.designtokens.org/format/',
    meta: {
      name: 'Hunter Club — Dark Industrial Neon',
      version: '1.0.0',
      mode: 'dark',
      presetId: HUNTER_CLUB_OFFICIAL_PRESET.id,
      iconLibrary: '@phosphor-icons/react',
      googleFontsUrl: GOOGLE_FONTS_LINK,
      exportedAt: new Date().toISOString(),
    },
    color: {
      brand: {
        purpleDeep: { value: '#4934A6', type: 'color', description: 'Roxo institucional Hunter Club' },
        purpleElectric: { value: theme.colors.secondary || '#A855F7', type: 'color', description: 'Lilás elétrico / bordas e destaques' },
        lilacNeon: { value: '#C084FC', type: 'color', description: 'Lilás neon / labels e badges' },
        pinkNeon: { value: theme.colors.primary || '#F50080', type: 'color', description: 'Rosa neon primário / CTAs e foco' },
        pinkHover: { value: '#D4006E', type: 'color', description: 'Hover do CTA primário' },
        blueNeon: { value: '#3B82F6', type: 'color', description: 'Acento secundário de destaque' },
      },
      surface: {
        bgCanvas: { value: theme.colors.backgroundPrimary || '#050505', type: 'color', description: 'Fundo principal absoluto' },
        bgBase: { value: '#0D0D0D', type: 'color', description: 'Superfície de seções e containers' },
        bgElevated: { value: theme.colors.backgroundSecondary || '#141414', type: 'color', description: 'Cards, modais e barras' },
        bgInteractive: { value: '#1A1A1A', type: 'color', description: 'Hover de cards e inputs' },
        borderSubtle: { value: theme.colors.lines || '#242424', type: 'color', description: 'Divisores e bordas padrão' },
        borderHover: { value: '#383838', type: 'color', description: 'Bordas em estado de foco/hover' },
      },
      text: {
        primary: { value: theme.colors.textPrimary || '#FAFAFA', type: 'color' },
        secondary: { value: theme.colors.textSecondary || '#A3A3A3', type: 'color' },
        muted: { value: '#737373', type: 'color' },
      },
      semantic: {
        success: { value: '#10B981', type: 'color' },
        warning: { value: '#F59E0B', type: 'color' },
        danger: { value: '#EF4444', type: 'color' },
        whatsapp: { value: '#25D366', type: 'color' },
      },
    },
    gradient: {
      brandPrimary: 'linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%)',
      textHighlight: 'linear-gradient(90deg, #C084FC 0%, #F50080 55%, #A855F7 100%)',
      cardSubtle: 'linear-gradient(180deg, rgba(73, 52, 166, 0.16) 0%, rgba(10, 10, 10, 0.95) 100%)',
    },
    typography: {
      display: {
        fontFamily: theme.fonts.h1?.family || '"Archivo Black", sans-serif',
        fontWeight: theme.fonts.h1?.weight || '400',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
      },
      heading: {
        fontFamily: theme.fonts.heading || '"Barlow Semi Condensed", sans-serif',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
      },
      body: {
        fontFamily: theme.fonts.body?.family || '"Barlow Semi Condensed", sans-serif',
        fontWeight: theme.fonts.body?.weight || '400',
        lineHeight: '1.55',
      },
      mono: {
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: '600',
      },
    },
    radius: {
      buttonPrimary: theme.buttons.primary.radius || '8px',
      buttonSecondary: theme.buttons.secondary.radius || '8px',
      box: theme.boxes?.radius || '10px',
      modal: '12px',
      badge: '6px',
    },
    shadow: {
      glowPink: '0 0 28px rgba(245, 0, 128, 0.35)',
      glowPurple: '0 0 28px rgba(168, 85, 247, 0.30)',
      cardDark: '0 10px 30px rgba(0, 0, 0, 0.55)',
    },
    components: {
      buttonPrimary: theme.buttons.primary,
      buttonSecondary: theme.buttons.secondary,
      box: theme.boxes,
      icons: theme.icons,
      panels: theme.panels,
      animations: theme.animations,
    },
  };
}

function buildDesignSystemCssVars(theme: ThemeConfig): string {
  return `:root {
  /* === BRAND & ACCENTS (Hunter Club — Dark Industrial Neon) === */
  --hc-purple-deep: #4934A6;
  --hc-purple-electric: ${theme.colors.secondary || '#A855F7'};
  --hc-lilac-neon: #C084FC;
  --hc-pink-neon: ${theme.colors.primary || '#F50080'};
  --hc-pink-hover: #D4006E;

  /* === SURFACES & BORDERS === */
  --hc-bg-canvas: ${theme.colors.backgroundPrimary || '#050505'};
  --hc-bg-base: #0D0D0D;
  --hc-bg-elevated: ${theme.colors.backgroundSecondary || '#141414'};
  --hc-bg-interactive: #1A1A1A;
  --hc-border-subtle: ${theme.colors.lines || '#242424'};
  --hc-border-hover: #383838;

  /* === TEXT === */
  --hc-text-primary: ${theme.colors.textPrimary || '#FAFAFA'};
  --hc-text-secondary: ${theme.colors.textSecondary || '#A3A3A3'};
  --hc-text-muted: #737373;

  /* === GRADIENTS & GLOWS === */
  --hc-gradient-brand: linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%);
  --hc-gradient-text: linear-gradient(90deg, #C084FC 0%, #F50080 55%, #A855F7 100%);
  --hc-glow-pink: 0 0 28px rgba(245, 0, 128, 0.35);
  --hc-glow-purple: 0 0 28px rgba(168, 85, 247, 0.30);

  /* === TYPOGRAPHY === */
  --hc-font-display: ${theme.fonts.h1?.family || '"Archivo Black", sans-serif'};
  --hc-font-body: ${theme.fonts.body?.family || '"Barlow Semi Condensed", sans-serif'};
  --hc-font-mono: "JetBrains Mono", monospace;

  /* === RADIUS === */
  --hc-radius-btn: ${theme.buttons.primary.radius || '8px'};
  --hc-radius-card: ${theme.boxes?.radius || '10px'};
}`;
}

function buildDesignSystemMarkdownReport(theme: ThemeConfig): string {
  const jsonText = JSON.stringify(buildDesignSystemTokensJson(theme), null, 2);
  const cssVars = buildDesignSystemCssVars(theme);
  return `# Hunter Club — Relatório Completo do Design System (Dark Industrial Neon)

Este documento reúne todos os tokens visuais, tipografia, superfícies, gradientes, raios, componentes e código base do Design System oficial do **Hunter Club**, pronto para servir como modelo de importação em novos projetos (React, Next.js, Tailwind CSS v4 ou Figma Tokens).

---

## 1. Identidade & Conceito Visual
- **Nome Oficial:** Hunter Club — Dark Industrial Neon
- **Preset ID:** \`${HUNTER_CLUB_OFFICIAL_PRESET.id}\`
- **Modo Base:** Dark Mode de alto contraste (fundo preto absoluto \`#050505\` + superfícies grafite \`#0D0D0D\` / \`#141414\`)
- **Acentos Principais:** Roxo Profundo (\`#4934A6\`) → Lilás Elétrico (\`${theme.colors.secondary || '#A855F7'}\`) → Rosa Neon (\`${theme.colors.primary || '#F50080'}\`)
- **Iconografia:** Phosphor Icons (\`@phosphor-icons/react\`, estilo \`${theme.icons?.style || 'outline'}\`)

---

## 2. Paleta de Cores

### Marca & Acentos
| Nome | Variável CSS | Hex | Uso |
| :--- | :--- | :--- | :--- |
| Roxo Hunter | \`--hc-purple-deep\` | \`#4934A6\` | Base de gradientes, containers de destaque |
| Lilás Elétrico | \`--hc-purple-electric\` | \`${theme.colors.secondary || '#A855F7'}\` | Bordas ativas, botões secundários, acentos |
| Lilás Neon | \`--hc-lilac-neon\` | \`#C084FC\` | Labels de categoria, badges, ícones ativos |
| Rosa Neon (CTA) | \`--hc-pink-neon\` | \`${theme.colors.primary || '#F50080'}\` | Botões principais, foco, links ativos |
| Rosa Hover | \`--hc-pink-hover\` | \`#D4006E\` | Estado hover de botões primários |

### Superfícies & Texto
| Nome | Variável CSS | Hex | Uso |
| :--- | :--- | :--- | :--- |
| Preto Absoluto | \`--hc-bg-canvas\` | \`${theme.colors.backgroundPrimary || '#050505'}\` | Background global do body |
| Superfície Base | \`--hc-bg-base\` | \`#0D0D0D\` | Painéis principais e wrappers |
| Painel Elevado | \`--hc-bg-elevated\` | \`${theme.colors.backgroundSecondary || '#141414'}\` | Cards, boxes, modais, inputs |
| Borda Sutil | \`--hc-border-subtle\` | \`${theme.colors.lines || '#242424'}\` | Linhas divisórias e contorno de cards |
| Texto Principal | \`--hc-text-primary\` | \`${theme.colors.textPrimary || '#FAFAFA'}\` | Títulos e conteúdo principal |
| Texto Secundário | \`--hc-text-secondary\` | \`${theme.colors.textSecondary || '#A3A3A3'}\` | Subtítulos, descrições e metadados |

---

## 3. Tipografia

Importação Google Fonts:
\`\`\`html
<link rel="stylesheet" href="${GOOGLE_FONTS_LINK}" />
\`\`\`

- **Display / H1 / H2 / H3:** \`${theme.fonts.h1?.family || '"Archivo Black", sans-serif'}\` (uppercase, tracking \`0.06em\`)
- **Corpo / UI / Navegação / Botões:** \`${theme.fonts.body?.family || '"Barlow Semi Condensed", sans-serif'}\` (pesos 400–800)
- **Monospace / Códigos / Contadores:** \`"JetBrains Mono", monospace\`

---

## 4. Variáveis CSS (\`:root\`)

\`\`\`css
${cssVars}
\`\`\`

---

## 5. Modelo Importável de Design Tokens (JSON)

\`\`\`json
${jsonText}
\`\`\`
`;
}

export default function AdminLayoutConfig({ onBack, activeTabId }: { onBack: () => void; activeTabId?: string }) {
  const { theme: currentTheme } = useThemeConfig();
  const [activeTab, setActiveTab] = useState(activeTabId || 'colors');
  const [theme, setTheme] = useState<ThemeConfig>(currentTheme || DEFAULT_THEME);
  const [saving, setSaving] = useState(false);
  const [cleaningPresets, setCleaningPresets] = useState(false);
  const [legacyPresetIds, setLegacyPresetIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [codePreviewTab, setCodePreviewTab] = useState<'css' | 'json'>('json');

  useEffect(() => {
    const inspectLegacyPresets = async () => {
      try {
        const docs = await adminList('layout_presets');
        const extras = docs
          .map((d: any) => String(d?.id || ''))
          .filter((id) => id && id !== HUNTER_CLUB_OFFICIAL_PRESET.id);
        setLegacyPresetIds(extras);
      } catch (e) {
        console.error('Erro ao inspecionar presets no banco:', e);
      }
    };
    inspectLegacyPresets();
  }, []);

  useEffect(() => {
    if (activeTabId) {
      setActiveTab(activeTabId);
    }
  }, [activeTabId]);

  useEffect(() => {
    if (currentTheme) {
      setTheme(currentTheme);
    }
  }, [currentTheme]);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const normalizedTheme: ThemeConfig = {
        ...theme,
        preset: HUNTER_CLUB_OFFICIAL_PRESET.theme.preset,
      };
      const res = await adminSave('settings', 'layout_config', normalizedTheme);
      if (!res.success) {
        try {
          await setDoc(doc(db, 'settings', 'layout_config'), normalizedTheme);
        } catch {
          throw new Error(res.error || 'Erro ao gravar layout');
        }
      }
      // Mantém sincronizado apenas o Design System oficial em layout_presets
      await adminSave('layout_presets', HUNTER_CLUB_OFFICIAL_PRESET.id, {
        name: HUNTER_CLUB_OFFICIAL_PRESET.name,
        description: HUNTER_CLUB_OFFICIAL_PRESET.description,
        theme: normalizedTheme,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
      setFeedback({ type: 'success', text: 'Configurações do Design System salvas com sucesso!' });
      setTimeout(() => setFeedback(null), 3500);
    } catch (e: any) {
      console.error(e);
      setFeedback({ type: 'error', text: e?.message || 'Erro ao salvar as configurações.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePurgeOtherDesignSystems = async () => {
    if (legacyPresetIds.length === 0) return;
    setCleaningPresets(true);
    setFeedback(null);
    try {
      let removed = 0;
      for (const id of legacyPresetIds) {
        const res = await adminDelete('layout_presets', id);
        if (res.success) removed++;
      }
      setLegacyPresetIds([]);
      setFeedback({
        type: 'success',
        text: `${removed} Design System(s) antigo(s) removido(s) do banco. Apenas o Design System oficial do Hunter Club foi mantido.`,
      });
    } catch (e: any) {
      setFeedback({ type: 'error', text: 'Erro ao remover presets antigos: ' + (e?.message || 'Erro inesperado') });
    } finally {
      setCleaningPresets(false);
    }
  };

  const handleRestoreOfficialDesignSystem = () => {
    setTheme(HUNTER_CLUB_OFFICIAL_PRESET.theme);
    setFeedback({
      type: 'success',
      text: 'Tokens oficiais do Hunter Club (Dark Industrial Neon) carregados. Clique em "SALVAR LAYOUT" para aplicar.',
    });
  };

  const tabs = [
    { id: 'colors', label: 'Paleta de Cores', icon: 'palette' },
    { id: 'fonts', label: 'Fontes e Títulos', icon: 'text-aa' },
    { id: 'buttons', label: 'Estilo de Botões', icon: 'rectangle' },
    { id: 'icons', label: 'Estilo de Ícones', icon: 'star' },
    { id: 'boxes', label: 'Estilo de Boxes', icon: 'bounding-box' },
    { id: 'bg', label: 'Estilo de Fundo', icon: 'image-square' },
    { id: 'anim', label: 'Estilo de Animações', icon: 'film-strip' },
    { id: 'panels', label: 'Layout Painéis', icon: 'layout' },
    { id: 'preset', label: 'Design System Atual', icon: 'swatches' },
    { id: 'report', label: 'Relatório Design System', icon: 'file-code' },
  ];

  const updateColor = (key: keyof ThemeConfig['colors'], value: string) => {
    setTheme({ ...theme, colors: { ...theme.colors, [key]: value } });
  };

  const updateFont = (type: 'h1' | 'h2' | 'h3' | 'body', key: 'family' | 'weight' | 'style', value: string) => {
    setTheme({ ...theme, fonts: { ...theme.fonts, [type]: { ...theme.fonts[type], [key]: value } } });
  };

  const fontOptions = [
    { name: 'Archivo Black (Títulos Oficial Hunter)', value: '"Archivo Black", sans-serif' },
    { name: 'Barlow Semi Condensed (Textos / Menus Oficial Hunter)', value: '"Barlow Semi Condensed", sans-serif' },
    { name: 'DM Sans', value: "'DM Sans', sans-serif" },
    { name: 'Oswald', value: 'Oswald, sans-serif' },
    { name: 'Playfair Display', value: 'Playfair Display, serif' },
  ];

  const colorSwatches: ColorTokenSpec[] = useMemo(
    () => [
      { name: 'Roxo Hunter', token: 'brand.purpleDeep', cssVar: '--hc-purple-deep', hex: '#4934A6', usage: 'Base de degradês e destaque institucional' },
      { name: 'Lilás Elétrico', token: 'brand.purpleElectric', cssVar: '--hc-purple-electric', hex: theme.colors.secondary || '#A855F7', usage: 'Bordas ativas, botões secundários e destaques' },
      { name: 'Lilás Neon', token: 'brand.lilacNeon', cssVar: '--hc-lilac-neon', hex: '#C084FC', usage: 'Badges, categorias, labels e ícones' },
      { name: 'Rosa Neon (CTA)', token: 'brand.pinkNeon', cssVar: '--hc-pink-neon', hex: theme.colors.primary || '#F50080', usage: 'Botões principais, foco, seleção ativa' },
      { name: 'Rosa Hover', token: 'brand.pinkHover', cssVar: '--hc-pink-hover', hex: '#D4006E', usage: 'Estado hover do CTA primário' },
      { name: 'Preto Absoluto', token: 'surface.bgCanvas', cssVar: '--hc-bg-canvas', hex: theme.colors.backgroundPrimary || '#050505', usage: 'Fundo global das páginas' },
      { name: 'Superfície Base', token: 'surface.bgBase', cssVar: '--hc-bg-base', hex: '#0D0D0D', usage: 'Containers principais e seções' },
      { name: 'Painel Elevado', token: 'surface.bgElevated', cssVar: '--hc-bg-elevated', hex: theme.colors.backgroundSecondary || '#141414', usage: 'Cards, boxes, modais e inputs' },
      { name: 'Borda Sutil', token: 'surface.borderSubtle', cssVar: '--hc-border-subtle', hex: theme.colors.lines || '#242424', usage: 'Contornos e divisores' },
      { name: 'Texto Principal', token: 'text.primary', cssVar: '--hc-text-primary', hex: theme.colors.textPrimary || '#FAFAFA', usage: 'Títulos e leitura de alto contraste' },
      { name: 'Texto Secundário', token: 'text.secondary', cssVar: '--hc-text-secondary', hex: theme.colors.textSecondary || '#A3A3A3', usage: 'Descrições, legendas e metadados' },
      { name: 'WhatsApp / Sucesso', token: 'semantic.whatsapp', cssVar: '--hc-whatsapp', hex: '#25D366', usage: 'Ações de contato WhatsApp e confirmações' },
    ],
    [theme]
  );

  const reportJsonString = useMemo(() => JSON.stringify(buildDesignSystemTokensJson(theme), null, 2), [theme]);
  const reportCssString = useMemo(() => buildDesignSystemCssVars(theme), [theme]);
  const reportMarkdownString = useMemo(() => buildDesignSystemMarkdownReport(theme), [theme]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
  };

  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl overflow-hidden flex flex-col min-h-[600px]">
      {/* Header */}
      <div className="w-full flex-col">
        <div className="bg-black/50 p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              data-trial-allow="true"
              onClick={onBack}
              className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 cursor-pointer"
            >
              <i className="ph ph-arrow-left text-xl"></i>
              <span className="font-barlow text-sm uppercase tracking-wider">Voltar</span>
            </button>
            <h3 className="font-oswald text-xl text-white tracking-widest uppercase">
              {tabs.find((t) => t.id === activeTab)?.label || 'Personalização'}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            {activeTab !== 'report' && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="bg-[#F50080] text-white font-oswald uppercase tracking-widest font-bold px-6 py-2 rounded-lg hover:bg-[#D4006E] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {saving ? <i className="ph ph-spinner animate-spin"></i> : <i className="ph ph-check"></i>}
                {saving ? 'SALVANDO...' : 'SALVAR LAYOUT'}
              </button>
            )}
          </div>
        </div>

        {/* Barra de abas de Personalização */}
        <div className="bg-[#070707] border-b border-white/10 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-trial-allow="true"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-oswald text-[11px] uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 border ${
                  isActive
                    ? 'bg-[#F50080] border-[#F50080] text-white font-bold'
                    : 'bg-[#141414] border-white/10 text-gray-400 hover:text-white hover:border-[#A855F7]/50'
                }`}
              >
                <i className={`ph ph-${tab.icon} text-sm`}></i>
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`mx-6 mt-4 p-3 rounded-lg text-xs font-barlow flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-red-950/50 border-red-500/40 text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle size={16} weight="bold" className="shrink-0" />
          ) : (
            <WarningCircle size={16} weight="bold" className="shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto bg-[#0A0A0A]">
        {activeTab === 'colors' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Defina as cores principais do Design System atual.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Cor Principal</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.primary} onChange={(e) => updateColor('primary', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.primary} onChange={(e) => updateColor('primary', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Cor Secundária</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.secondary} onChange={(e) => updateColor('secondary', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.secondary} onChange={(e) => updateColor('secondary', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Fundo Principal (Escura)</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.backgroundPrimary} onChange={(e) => updateColor('backgroundPrimary', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.backgroundPrimary} onChange={(e) => updateColor('backgroundPrimary', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Fundo Secundário (Apoio)</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.backgroundSecondary} onChange={(e) => updateColor('backgroundSecondary', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.backgroundSecondary} onChange={(e) => updateColor('backgroundSecondary', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Texto Principal (Clara)</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.textPrimary} onChange={(e) => updateColor('textPrimary', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.textPrimary} onChange={(e) => updateColor('textPrimary', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Linhas / Bordas</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={theme.colors.lines} onChange={(e) => updateColor('lines', e.target.value)} className="w-12 h-12 bg-transparent border-0 cursor-pointer" />
                  <input type="text" value={theme.colors.lines} onChange={(e) => updateColor('lines', e.target.value)} className="flex-1 bg-black/50 border border-white/10 p-2 text-white font-mono text-sm" />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'fonts' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Selecione e edite os estilos de fontes e títulos.</p>
            {['h1', 'h2', 'h3', 'body'].map((type) => (
              <div key={type} className="border border-white/10 p-4 rounded-lg bg-black/30">
                <h4 className="text-white font-oswald tracking-widest uppercase mb-4">
                  {type === 'body' ? 'Fonte de Texto Geral' : `Título ${type.toUpperCase()}`}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Família da Fonte</label>
                    <select
                      value={(theme.fonts[type as keyof ThemeConfig['fonts']] as any)?.family}
                      onChange={(e) => updateFont(type as any, 'family', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 p-2 text-white"
                    >
                      {fontOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Peso (Negrito)</label>
                    <select
                      value={(theme.fonts[type as keyof ThemeConfig['fonts']] as any)?.weight}
                      onChange={(e) => updateFont(type as any, 'weight', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 p-2 text-white"
                    >
                      <option value="300">Light</option>
                      <option value="400">Regular</option>
                      <option value="500">Medium</option>
                      <option value="600">Semibold</option>
                      <option value="700">Bold</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">Estilo (Itálico)</label>
                    <select
                      value={(theme.fonts[type as keyof ThemeConfig['fonts']] as any)?.style}
                      onChange={(e) => updateFont(type as any, 'style', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 p-2 text-white"
                    >
                      <option value="normal">Normal</option>
                      <option value="italic">Itálico</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'buttons' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Estilize o formato e cores dos botões.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-white/10 p-4 rounded-lg bg-black/30">
                <h4 className="text-white font-oswald tracking-widest uppercase mb-4">Botão Principal</h4>
                <label className="block text-xs text-gray-500 mb-2">Formato (Bordas)</label>
                <select
                  value={theme.buttons.primary.shape === 'pill' ? 'rounded' : theme.buttons.primary.shape}
                  onChange={(e) => {
                    const shape = e.target.value;
                    let radius = '0px';
                    if (shape === 'rounded') radius = '10px';
                    if (shape === 'soft') radius = '14px';
                    setTheme({ ...theme, buttons: { ...theme.buttons, primary: { ...theme.buttons.primary, shape, radius } } });
                  }}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="straight">Reto (0px)</option>
                  <option value="rounded">Quadrado c/ Bordas Arredondadas (10px)</option>
                  <option value="soft">Bordas Suaves (14px)</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Preenchimento</label>
                <select
                  value={theme.buttons.primary.fill}
                  onChange={(e) => setTheme({ ...theme, buttons: { ...theme.buttons, primary: { ...theme.buttons.primary, fill: e.target.value } } })}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="solid">Cor Sólida</option>
                  <option value="translucent">Translúcido</option>
                  <option value="gradient">Degradê</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Contorno / Borda (Espessura)</label>
                <select
                  value={theme.buttons.primary.outlineThickness}
                  onChange={(e) => {
                    const thick = e.target.value;
                    const border = thick === '0px' ? 'none' : `${thick} solid ${theme.buttons.primary.outlineColor}`;
                    setTheme({ ...theme, buttons: { ...theme.buttons, primary: { ...theme.buttons.primary, outlineThickness: thick, border } } });
                  }}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="0px">Sem Contorno</option>
                  <option value="1px">Fino (1px)</option>
                  <option value="2px">Médio (2px)</option>
                  <option value="4px">Grosso (4px)</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Cor do Contorno</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.buttons.primary.outlineColor}
                    onChange={(e) => {
                      const col = e.target.value;
                      const border = theme.buttons.primary.outlineThickness === '0px' ? 'none' : `${theme.buttons.primary.outlineThickness} solid ${col}`;
                      setTheme({ ...theme, buttons: { ...theme.buttons, primary: { ...theme.buttons.primary, outlineColor: col, border } } });
                    }}
                    className="w-12 h-12 bg-transparent border-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="border border-white/10 p-4 rounded-lg bg-black/30">
                <h4 className="text-white font-oswald tracking-widest uppercase mb-4">Botão Secundário</h4>
                <label className="block text-xs text-gray-500 mb-2">Formato (Bordas)</label>
                <select
                  value={theme.buttons.secondary.shape === 'pill' ? 'rounded' : theme.buttons.secondary.shape}
                  onChange={(e) => {
                    const shape = e.target.value;
                    let radius = '0px';
                    if (shape === 'rounded') radius = '10px';
                    if (shape === 'soft') radius = '14px';
                    setTheme({ ...theme, buttons: { ...theme.buttons, secondary: { ...theme.buttons.secondary, shape, radius } } });
                  }}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="straight">Reto (0px)</option>
                  <option value="rounded">Quadrado c/ Bordas Arredondadas (10px)</option>
                  <option value="soft">Bordas Suaves (14px)</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Preenchimento</label>
                <select
                  value={theme.buttons.secondary.fill}
                  onChange={(e) => setTheme({ ...theme, buttons: { ...theme.buttons, secondary: { ...theme.buttons.secondary, fill: e.target.value } } })}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="solid">Cor Sólida</option>
                  <option value="translucent">Translúcido</option>
                  <option value="gradient">Degradê</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Contorno / Borda (Espessura)</label>
                <select
                  value={theme.buttons.secondary.outlineThickness}
                  onChange={(e) => {
                    const thick = e.target.value;
                    const border = thick === '0px' ? 'none' : `${thick} solid ${theme.buttons.secondary.outlineColor}`;
                    setTheme({ ...theme, buttons: { ...theme.buttons, secondary: { ...theme.buttons.secondary, outlineThickness: thick, border } } });
                  }}
                  className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
                >
                  <option value="0px">Sem Contorno</option>
                  <option value="1px">Fino (1px)</option>
                  <option value="2px">Médio (2px)</option>
                  <option value="4px">Grosso (4px)</option>
                </select>

                <label className="block text-xs text-gray-500 mb-2">Cor do Contorno</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={theme.buttons.secondary.outlineColor}
                    onChange={(e) => {
                      const col = e.target.value;
                      const border = theme.buttons.secondary.outlineThickness === '0px' ? 'none' : `${theme.buttons.secondary.outlineThickness} solid ${col}`;
                      setTheme({ ...theme, buttons: { ...theme.buttons, secondary: { ...theme.buttons.secondary, outlineColor: col, border } } });
                    }}
                    className="w-12 h-12 bg-transparent border-0 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'icons' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Defina o estilo padrão de ícones em todo o sistema.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {['outline', 'solid', '3d', 'emoji'].map((style) => (
                <div
                  key={style}
                  onClick={() => setTheme({ ...theme, icons: { style: style as any } })}
                  className={`border rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer transition-colors ${
                    theme.icons?.style === style ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                  }`}
                >
                  <div className="text-4xl text-white">
                    {style === 'outline' && <i className="ph ph-star"></i>}
                    {style === 'solid' && <i className="ph-fill ph-star"></i>}
                    {style === '3d' && <span className="drop-shadow-lg">⭐</span>}
                    {style === 'emoji' && <span>⭐</span>}
                  </div>
                  <span className="font-oswald uppercase tracking-widest text-sm text-white">
                    {style === 'outline' ? 'Outline' : style === 'solid' ? 'Sólido' : style === '3d' ? '3D' : 'Emoji'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'boxes' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Configure o estilo visual dos cartões (boxes).</p>
            <div className="border border-white/10 p-6 rounded-lg bg-black/30 max-w-xl">
              <label className="block text-xs text-gray-500 mb-2">Formato (Bordas Arredondadas)</label>
              <select
                value={theme.boxes?.radius}
                onChange={(e) => setTheme({ ...theme, boxes: { ...theme.boxes!, radius: e.target.value } })}
                className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
              >
                <option value="0px">Retos (0px)</option>
                <option value="8px">Levemente Arredondados (8px)</option>
                <option value="10px">Padrão Hunter Club (10px)</option>
                <option value="16px">Arredondados (16px)</option>
                <option value="24px">Super Curvos (24px)</option>
              </select>

              <label className="block text-xs text-gray-500 mb-2">Preenchimento</label>
              <select
                value={theme.boxes?.fillType}
                onChange={(e) => setTheme({ ...theme, boxes: { ...theme.boxes!, fillType: e.target.value as any } })}
                className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
              >
                <option value="solid">Cor Sólida</option>
                <option value="translucent">Translúcido (com blur)</option>
                <option value="gradient">Gradiente sutil</option>
              </select>

              <label className="block text-xs text-gray-500 mb-2">Cor do Preenchimento</label>
              <div className="flex items-center gap-3 mb-4">
                <input
                  type="color"
                  value={theme.boxes?.fillColor}
                  onChange={(e) => setTheme({ ...theme, boxes: { ...theme.boxes!, fillColor: e.target.value } })}
                  className="w-12 h-12 bg-transparent border-0 cursor-pointer"
                />
              </div>

              <label className="block text-xs text-gray-500 mb-2">Espessura da Borda</label>
              <select
                value={theme.boxes?.borderThickness}
                onChange={(e) => setTheme({ ...theme, boxes: { ...theme.boxes!, borderThickness: e.target.value } })}
                className="w-full bg-black/50 border border-white/10 p-2 text-white mb-4"
              >
                <option value="0px">Sem Borda</option>
                <option value="1px">Fina (1px)</option>
                <option value="2px">Média (2px)</option>
              </select>

              <label className="block text-xs text-gray-500 mb-2">Cor da Borda</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={theme.boxes?.borderColor}
                  onChange={(e) => setTheme({ ...theme, boxes: { ...theme.boxes!, borderColor: e.target.value } })}
                  className="w-12 h-12 bg-transparent border-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bg' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Escolha o fundo global das páginas.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div
                onClick={() => setTheme({ ...theme, background: { type: 'dark', value: '#050505' } })}
                className={`border rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer transition-colors ${
                  theme.background.type === 'dark' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="w-full h-12 bg-[#050505] rounded border border-white/20"></div>
                <span className="font-oswald uppercase text-white">Escuro</span>
              </div>
              <div
                onClick={() => setTheme({ ...theme, background: { type: 'light', value: '#ffffff' } })}
                className={`border rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer transition-colors ${
                  theme.background.type === 'light' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="w-full h-12 bg-white rounded border border-gray-300"></div>
                <span className="font-oswald uppercase text-white">Claro</span>
              </div>
              <div
                onClick={() => setTheme({ ...theme, background: { ...theme.background, type: 'image' } })}
                className={`border rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer transition-colors ${
                  theme.background.type === 'image' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="w-full h-12 bg-gray-800 rounded flex items-center justify-center">
                  <i className="ph ph-image text-xl text-white"></i>
                </div>
                <span className="font-oswald uppercase text-white">Imagem</span>
              </div>
              <div
                onClick={() => setTheme({ ...theme, background: { ...theme.background, type: 'video' } })}
                className={`border rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer transition-colors ${
                  theme.background.type === 'video' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="w-full h-12 bg-gray-800 rounded flex items-center justify-center">
                  <i className="ph ph-video text-xl text-white"></i>
                </div>
                <span className="font-oswald uppercase text-white">Vídeo</span>
              </div>
            </div>

            {(theme.background.type === 'image' || theme.background.type === 'video') && (
              <div className="mt-6 border border-white/10 p-4 bg-black/30 rounded-lg">
                <label className="block text-xs text-gray-500 font-barlow uppercase tracking-wider mb-2">
                  URL {theme.background.type === 'image' ? 'da Imagem' : 'do Vídeo'}
                </label>
                <input
                  type="text"
                  value={theme.background.value}
                  onChange={(e) => setTheme({ ...theme, background: { ...theme.background, value: e.target.value } })}
                  className="w-full bg-black/50 border border-white/10 p-3 text-white"
                  placeholder="https://..."
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'anim' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Configurar transições e animações entre as páginas.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['none', 'horizontal', 'vertical', 'crossfade', 'out-in'].map((anim) => (
                <div
                  key={anim}
                  onClick={() => setTheme({ ...theme, animations: { transition: anim as any } })}
                  className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                    theme.animations.transition === anim ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="text-white font-oswald font-bold tracking-widest uppercase">
                      {anim === 'none'
                        ? 'Sem Animação'
                        : anim === 'horizontal'
                          ? 'Deslizamento Horizontal'
                          : anim === 'vertical'
                            ? 'Deslizamento Vertical'
                            : anim === 'crossfade'
                              ? 'Fade (Esmaecimento)'
                              : 'Out-In (Fade sequencial)'}
                    </h5>
                    {theme.animations.transition === anim && <i className="ph-fill ph-check-circle text-[#F50080]"></i>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'panels' && (
          <div className="space-y-6">
            <p className="text-gray-400 text-sm mb-6">Configure o estilo base (claro ou escuro) dos painéis de controle e cliente.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
              <div
                onClick={() => setTheme({ ...theme, panels: { theme: 'dark' } })}
                className={`border rounded-lg p-6 flex items-center justify-between cursor-pointer transition-colors ${
                  theme.panels?.theme === 'dark' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-black border border-white/20 rounded"></div>
                  <span className="font-oswald uppercase text-white tracking-widest">Escuro (Dark Mode)</span>
                </div>
                {theme.panels?.theme === 'dark' && <i className="ph-fill ph-check-circle text-xl text-[#F50080]"></i>}
              </div>
              <div
                onClick={() => setTheme({ ...theme, panels: { theme: 'light' } })}
                className={`border rounded-lg p-6 flex items-center justify-between cursor-pointer transition-colors ${
                  theme.panels?.theme === 'light' ? 'border-[#F50080] bg-[#4934A6]/20' : 'border-white/10 hover:border-white/30 bg-black/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white border border-gray-300 rounded"></div>
                  <span className="font-oswald uppercase text-white tracking-widest">Claro (Light Mode)</span>
                </div>
                {theme.panels?.theme === 'light' && <i className="ph-fill ph-check-circle text-xl text-[#F50080]"></i>}
              </div>
            </div>
          </div>
        )}

        {/* APENAS O DESIGN SYSTEM ATUAL DO SISTEMA */}
        {activeTab === 'preset' && (
          <div className="space-y-6 max-w-4xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h4 className="font-oswald text-2xl text-white uppercase tracking-widest mb-1">
                  Design System Oficial do Sistema
                </h4>
                <p className="text-gray-400 text-sm">
                  Todos os demais Design Systems foram removidos. Apenas a identidade atual oficial do Hunter Club permanece ativa.
                </p>
              </div>

              {legacyPresetIds.length > 0 && (
                <button
                  type="button"
                  onClick={handlePurgeOtherDesignSystems}
                  disabled={cleaningPresets}
                  className="px-4 py-2 rounded-lg bg-red-500/15 hover:bg-red-500/30 border border-red-500/40 text-red-200 font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Trash size={15} />
                  {cleaningPresets
                    ? 'Removendo...'
                    : `Remover Outros Design Systems do Banco (${legacyPresetIds.length})`}
                </button>
              )}
            </div>

            {/* Único Card Oficial */}
            <div className="border-2 border-[#F50080] bg-gradient-to-br from-[#4934A6]/20 via-[#0D0D0D] to-[#141414] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkle size={22} weight="fill" className="text-[#F50080]" />
                  <div>
                    <span className="text-[10px] font-oswald uppercase tracking-[0.2em] text-[#C084FC] block">
                      Único Design System Ativo
                    </span>
                    <h5 className="text-white font-oswald text-xl font-bold tracking-widest uppercase">
                      Hunter Club — Dark Industrial Neon
                    </h5>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-oswald text-[11px] uppercase tracking-widest">
                  <CheckCircle size={14} weight="fill" />
                  Em Produção
                </span>
              </div>

              <p className="text-gray-300 text-sm font-barlow leading-relaxed">
                Identidade oficial do Hunter Club: Dark Mode de alto contraste (Preto Absoluto <code className="text-[#C084FC]">#050505</code> e Grafite <code className="text-[#C084FC]">#141414</code>), acentos em Roxo Hunter (<code className="text-[#C084FC]">#4934A6</code>), Lilás Elétrico (<code className="text-[#C084FC]">#A855F7</code>) e Rosa Neon (<code className="text-[#F50080]">#F50080</code>), tipografia <strong>Archivo Black</strong> + <strong>Barlow Semi Condensed</strong> e ícones <strong>Phosphor Icons</strong>.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                {[
                  { label: 'Canvas', hex: '#050505' },
                  { label: 'Card', hex: '#141414' },
                  { label: 'Roxo', hex: '#4934A6' },
                  { label: 'Lilás', hex: '#A855F7' },
                  { label: 'Lilás Neon', hex: '#C084FC' },
                  { label: 'Rosa CTA', hex: '#F50080' },
                ].map((c) => (
                  <div key={c.hex} className="bg-black/40 border border-white/10 rounded-lg p-2 flex flex-col gap-1.5">
                    <div className="w-full h-9 rounded border border-white/15" style={{ backgroundColor: c.hex }} />
                    <span className="font-oswald text-[10px] uppercase tracking-wider text-gray-300">{c.label}</span>
                    <span className="font-mono text-[10px] text-gray-400">{c.hex}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  data-trial-allow="true"
                  onClick={() => setActiveTab('report')}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#4934A6] via-[#A855F7] to-[#F50080] text-white font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer"
                >
                  <FileCode size={16} weight="bold" />
                  Abrir Relatório Completo & Exportar Modelo
                  <ArrowRight size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={handleRestoreOfficialDesignSystem}
                  className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 font-oswald text-xs uppercase tracking-widest cursor-pointer transition-colors"
                >
                  Restaurar Padrão Oficial
                </button>
              </div>
            </div>
          </div>
        )}

        {/* RELATÓRIO COMPLETO DO DESIGN SYSTEM (EXPORTÁVEL PARA OUTROS PROJETOS) */}
        {activeTab === 'report' && (
          <div className="space-y-8 max-w-6xl">
            {/* Cabeçalho do Relatório + Botões de Exportação */}
            <div className="bg-gradient-to-r from-[#4934A6]/25 via-[#141414] to-[#F50080]/20 border border-[#A855F7]/40 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-oswald uppercase tracking-[0.2em] text-[#C084FC]">
                  <FileCode size={14} weight="bold" />
                  Documentação Portátil • Modelo Importável
                </span>
                <h4 className="font-oswald text-2xl sm:text-3xl text-white uppercase tracking-wider">
                  Relatório Completo — Hunter Club Design System
                </h4>
                <p className="text-gray-300 text-sm font-barlow max-w-2xl">
                  Use os tokens, variáveis CSS e o modelo JSON abaixo para replicar ou importar exatamente este Design System (<strong>Dark Industrial Neon</strong>) em qualquer outro projeto.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  data-trial-allow="true"
                  onClick={() => copyText('md', reportMarkdownString)}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white font-oswald text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'md' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  {copiedKey === 'md' ? 'Markdown Copiado!' : 'Copiar Relatório (.MD)'}
                </button>
                <button
                  type="button"
                  data-trial-allow="true"
                  onClick={() => copyText('json', reportJsonString)}
                  className="px-3.5 py-2 rounded-lg bg-[#4934A6] hover:bg-[#5c43c7] text-white font-oswald text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedKey === 'json' ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
                  {copiedKey === 'json' ? 'JSON Copiado!' : 'Copiar Tokens (.JSON)'}
                </button>
                <button
                  type="button"
                  data-trial-allow="true"
                  onClick={() => downloadFile('hunter-club-design-system.json', reportJsonString, 'application/json')}
                  className="px-3.5 py-2 rounded-lg bg-[#F50080] hover:bg-[#D4006E] text-white font-oswald text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <DownloadSimple size={15} weight="bold" />
                  Baixar JSON
                </button>
                <button
                  type="button"
                  data-trial-allow="true"
                  onClick={() => downloadFile('HUNTER_CLUB_DESIGN_SYSTEM_REPORT.md', reportMarkdownString, 'text/markdown')}
                  className="px-3.5 py-2 rounded-lg bg-black/50 hover:bg-black/80 border border-[#F50080]/50 text-[#C084FC] font-oswald text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <DownloadSimple size={15} weight="bold" />
                  Baixar .MD
                </button>
              </div>
            </div>

            {/* 1. Paleta de Cores Interativa */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="font-oswald text-lg uppercase tracking-widest text-white">
                  1. Paleta de Cores & Tokens (Clique para copiar o Hex)
                </h5>
                <span className="text-xs text-gray-400 font-barlow">{colorSwatches.length} tokens oficiais</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {colorSwatches.map((swatch) => {
                  const isCopied = copiedKey === swatch.token;
                  return (
                    <button
                      key={swatch.token}
                      type="button"
                      data-trial-allow="true"
                      onClick={() => copyText(swatch.token, swatch.hex)}
                      className="text-left bg-[#141414] border border-white/10 hover:border-[#F50080]/60 rounded-xl p-3.5 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 mb-2.5">
                        <div
                          className="w-11 h-11 rounded-lg border border-white/20 shrink-0 shadow-inner"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="min-w-0">
                          <div className="font-oswald text-sm text-white uppercase tracking-wider truncate">
                            {swatch.name}
                          </div>
                          <div className="font-mono text-xs text-[#C084FC] flex items-center gap-1.5">
                            <span>{swatch.hex.toUpperCase()}</span>
                            {isCopied && <span className="text-[10px] text-emerald-400 font-sans">Copiado!</span>}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-[10px] text-gray-500 truncate">{swatch.cssVar}</div>
                      <p className="text-xs text-gray-400 font-barlow mt-1 leading-snug">{swatch.usage}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Gradientes & Efeitos Neon */}
            <section className="space-y-3">
              <h5 className="font-oswald text-lg uppercase tracking-widest text-white">
                2. Gradientes Institucionais & Sombras Neon
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 space-y-2.5">
                  <div
                    className="h-14 w-full rounded-lg border border-white/10"
                    style={{ background: 'linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%)' }}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-oswald text-xs uppercase tracking-widest text-white">Degradê Institucional Hunter</span>
                    <button
                      type="button"
                      data-trial-allow="true"
                      onClick={() => copyText('grad1', 'linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%)')}
                      className="text-[11px] font-mono text-[#C084FC] hover:text-white cursor-pointer"
                    >
                      {copiedKey === 'grad1' ? 'Copiado!' : 'Copiar CSS'}
                    </button>
                  </div>
                  <code className="block text-[11px] font-mono text-gray-400 break-all">
                    linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%)
                  </code>
                </div>

                <div className="bg-[#141414] border border-white/10 rounded-xl p-4 space-y-2.5">
                  <div
                    className="h-14 w-full rounded-lg border border-white/10"
                    style={{ background: 'linear-gradient(90deg, #C084FC 0%, #F50080 55%, #A855F7 100%)' }}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-oswald text-xs uppercase tracking-widest text-white">Degradê Destaque / Texto</span>
                    <button
                      type="button"
                      data-trial-allow="true"
                      onClick={() => copyText('grad2', 'linear-gradient(90deg, #C084FC 0%, #F50080 55%, #A855F7 100%)')}
                      className="text-[11px] font-mono text-[#C084FC] hover:text-white cursor-pointer"
                    >
                      {copiedKey === 'grad2' ? 'Copiado!' : 'Copiar CSS'}
                    </button>
                  </div>
                  <code className="block text-[11px] font-mono text-gray-400 break-all">
                    linear-gradient(90deg, #C084FC 0%, #F50080 55%, #A855F7 100%)
                  </code>
                </div>
              </div>
            </section>

            {/* 3. Tipografia & Componentes */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#141414] border border-white/10 rounded-xl p-5 space-y-4">
                <h5 className="font-oswald text-lg uppercase tracking-widest text-white">3. Tipografia Oficial</h5>
                <div className="space-y-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-[#C084FC]">DISPLAY / H1-H3 — Archivo Black</span>
                    <p className="text-2xl uppercase tracking-wider text-white mt-0.5" style={{ fontFamily: '"Archivo Black", sans-serif' }}>
                      HUNTER CLUB SÃO PAULO
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[#C084FC]">UI / CORPO — Barlow Semi Condensed</span>
                    <p className="text-sm text-gray-300 mt-0.5" style={{ fontFamily: '"Barlow Semi Condensed", sans-serif' }}>
                      Interface noturna de alto contraste para navegação fluida, cards, dashboards e operação de PDV em baixa luminosidade.
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-[#C084FC]">MONO / TOKENS — JetBrains Mono</span>
                    <p className="text-xs font-mono text-gray-400 mt-0.5">#050505 • #141414 • #4934A6 • #A855F7 • #F50080</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-barlow text-gray-400">Importação Google Fonts pronta:</span>
                  <button
                    type="button"
                    data-trial-allow="true"
                    onClick={() => copyText('gfonts', `<link rel="stylesheet" href="${GOOGLE_FONTS_LINK}" />`)}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-mono text-white cursor-pointer"
                  >
                    {copiedKey === 'gfonts' ? 'Tag <link> Copiada!' : 'Copiar Google Fonts'}
                  </button>
                </div>
              </div>

              <div className="bg-[#141414] border border-white/10 rounded-xl p-5 space-y-4">
                <h5 className="font-oswald text-lg uppercase tracking-widest text-white">4. Padrão de Componentes</h5>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="px-4 py-2 font-oswald text-xs uppercase tracking-widest font-bold text-white"
                    style={{
                      backgroundColor: theme.colors.primary || '#F50080',
                      borderRadius: theme.buttons.primary.radius || '8px',
                    }}
                  >
                    Botão Primário
                  </span>
                  <span
                    className="px-4 py-2 font-oswald text-xs uppercase tracking-widest font-bold text-white"
                    style={{
                      border: `1px solid ${theme.colors.secondary || '#A855F7'}`,
                      borderRadius: theme.buttons.secondary.radius || '8px',
                    }}
                  >
                    Botão Secundário
                  </span>
                  <span
                    className="px-4 py-2 font-oswald text-xs uppercase tracking-widest font-bold text-white"
                    style={{
                      background: 'linear-gradient(135deg, #4934A6 0%, #A855F7 52%, #F50080 100%)',
                      borderRadius: theme.buttons.primary.radius || '8px',
                    }}
                  >
                    CTA Gradiente
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs font-barlow text-gray-300 pt-2">
                  <div className="bg-black/40 border border-white/10 rounded-lg p-3">
                    <span className="text-[10px] font-oswald uppercase text-[#C084FC] block mb-1">Cards / Boxes</span>
                    Raio: <strong>{theme.boxes?.radius || '10px'}</strong> • Borda: <strong>{theme.boxes?.borderThickness || '1px'}</strong> ({theme.boxes?.borderColor || '#242424'})
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-lg p-3">
                    <span className="text-[10px] font-oswald uppercase text-[#C084FC] block mb-1">Ícones & Painéis</span>
                    Phosphor Icons (<strong>{theme.icons?.style || 'outline'}</strong>) • Painéis: <strong>{theme.panels?.theme || 'dark'}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Código Importável (JSON Tokens & CSS :root) */}
            <section className="bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-black/60 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Code size={18} className="text-[#F50080]" />
                  <span className="font-oswald text-sm uppercase tracking-widest text-white">
                    5. Código Pronto para Importação em Outro Projeto
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-trial-allow="true"
                    onClick={() => setCodePreviewTab('json')}
                    className={`px-3 py-1 rounded font-oswald text-[11px] uppercase tracking-wider cursor-pointer ${
                      codePreviewTab === 'json' ? 'bg-[#F50080] text-white font-bold' : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    Design Tokens (JSON)
                  </button>
                  <button
                    type="button"
                    data-trial-allow="true"
                    onClick={() => setCodePreviewTab('css')}
                    className={`px-3 py-1 rounded font-oswald text-[11px] uppercase tracking-wider cursor-pointer ${
                      codePreviewTab === 'css' ? 'bg-[#F50080] text-white font-bold' : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    Variáveis CSS (:root)
                  </button>
                  <button
                    type="button"
                    data-trial-allow="true"
                    onClick={() => copyText('codeblock', codePreviewTab === 'json' ? reportJsonString : reportCssString)}
                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-oswald text-[11px] uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'codeblock' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    {copiedKey === 'codeblock' ? 'Copiado!' : 'Copiar Código'}
                  </button>
                </div>
              </div>
              <pre className="p-4 text-xs font-mono text-gray-300 overflow-x-auto max-h-[380px] overflow-y-auto leading-relaxed">
                {codePreviewTab === 'json' ? reportJsonString : reportCssString}
              </pre>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
