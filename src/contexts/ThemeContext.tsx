import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export interface ThemeConfig {
  preset: string;
  colors: {
    primary: string;
    secondary: string;
    backgroundPrimary: string;
    backgroundSecondary: string;
    textPrimary: string;
    textSecondary: string;
    lines: string;
  };
  fonts: {
    h1: { family: string; weight: string; style: string };
    h2: { family: string; weight: string; style: string };
    h3: { family: string; weight: string; style: string };
    body: { family: string; weight: string; style: string };
    heading?: string; // keeping these for backwards compatibility if needed
  };
  buttons: {
    primary: { shape: string; radius: string; fill: string; outlineThickness: string; outlineColor: string; border: string; bg: string; text: string; hoverBg: string; hoverText: string; };
    secondary: { shape: string; radius: string; fill: string; outlineThickness: string; outlineColor: string; border: string; bg: string; text: string; hoverBg: string; hoverText: string; };
  };
  icons?: {
    style: 'outline' | 'solid' | '3d' | 'emoji';
  };
  boxes?: {
    radius: string;
    fillType: 'solid' | 'translucent' | 'gradient';
    fillColor: string;
    borderThickness: string;
    borderColor: string;
  };
  panels?: {
    theme: 'dark' | 'light';
  };
  animations: {
    transition: 'none' | 'horizontal' | 'vertical' | 'crossfade' | 'out-in';
  };
  background: {
    type: 'color' | 'image' | 'video' | 'dark' | 'light';
    value: string;
  };
}

export const DEFAULT_THEME: ThemeConfig = {
  preset: 'hunter-club-dark-industrial-neon',
  colors: {
    primary: '#F50080',
    secondary: '#A855F7',
    backgroundPrimary: '#050505',
    backgroundSecondary: '#141414',
    textPrimary: '#FAFAFA',
    textSecondary: '#A3A3A3',
    lines: '#242424',
  },
  fonts: {
    h1: { family: '"Archivo Black", sans-serif', weight: '400', style: 'normal' },
    h2: { family: '"Archivo Black", sans-serif', weight: '400', style: 'normal' },
    h3: { family: '"Archivo Black", sans-serif', weight: '400', style: 'normal' },
    body: { family: '"Barlow Semi Condensed", sans-serif', weight: '400', style: 'normal' },
    heading: '"Barlow Semi Condensed", sans-serif',
  },
  buttons: {
    primary: {
      shape: 'rounded',
      radius: '8px',
      fill: 'solid',
      outlineThickness: '0px',
      outlineColor: '#F50080',
      border: 'none',
      bg: '#F50080',
      text: '#FAFAFA',
      hoverBg: '#D4006E',
      hoverText: '#FAFAFA',
    },
    secondary: {
      shape: 'rounded',
      radius: '8px',
      fill: 'outline',
      outlineThickness: '1px',
      outlineColor: '#A855F7',
      border: '1px solid #A855F7',
      bg: 'transparent',
      text: '#FAFAFA',
      hoverBg: 'rgba(168, 85, 247, 0.16)',
      hoverText: '#FAFAFA',
    },
  },
  icons: {
    style: 'outline'
  },
  boxes: {
    radius: '10px',
    fillType: 'solid',
    fillColor: '#141414',
    borderThickness: '1px',
    borderColor: '#242424'
  },
  panels: {
    theme: 'dark'
  },
  animations: {
    transition: 'none',
  },
  background: {
    type: 'dark',
    value: '#050505',
  }
};

export const HUNTER_CLUB_OFFICIAL_PRESET = {
  id: 'hunter_club_dark_industrial_neon',
  name: 'Hunter Club (Dark Industrial Neon)',
  description: 'Identidade oficial Hunter Club: fundo Preto Absoluto (#050505) e Grafite (#141414), degradê institucional Roxo (#4934A6) → Lilás (#A855F7) → Rosa Hunter (#F50080), tipografia Archivo Black + Barlow Semi Condensed.',
  theme: DEFAULT_THEME,
};

// Alias mantido por compatibilidade
export const CLUBE_SOHO_OFFICIAL_PRESET = HUNTER_CLUB_OFFICIAL_PRESET;

const THEME_STORAGE_KEY = 'hunter_club_theme_v1';

const sanitizeButtonRadius = (btn?: Partial<ThemeConfig['buttons']['primary']>, fallback = DEFAULT_THEME.buttons.primary) => {
  const merged = { ...fallback, ...(btn || {}) };
  if (!merged.radius || merged.radius === '9999px' || merged.shape === 'pill') {
    merged.shape = 'rounded';
    merged.radius = '10px';
  }
  return merged;
};

const isLegacyOrangeTheme = (data?: Partial<ThemeConfig> | null): boolean => {
  if (!data) return false;
  const primary = (data.colors?.primary || '').toLowerCase();
  const secondary = (data.colors?.secondary || '').toLowerCase();
  const h1Font = (data.fonts?.h1?.family || '').toLowerCase();
  return (
    data.preset === 'orange-black-straight-line' ||
    data.preset === 'blue-red-neon-varsity' ||
    data.preset === 'blue-red-varsity-dark' ||
    data.preset === 'blue-red-varsity-outline' ||
    data.preset === 'clube-soho-neon-fire-pink' ||
    secondary === '#1c1a8f' ||
    secondary === '#c81143' ||
    primary === '#d10a0a' ||
    primary === '#ec222c' ||
    primary.includes('4d00') ||
    h1Font.includes('varsity') ||
    h1Font.includes('graduate') ||
    h1Font.includes('alfa slab') ||
    h1Font.includes('alumni sans') ||
    h1Font.includes('montserrat')
  );
};

const ThemeContext = createContext<{theme: ThemeConfig; loading: boolean}>({
  theme: DEFAULT_THEME,
  loading: true,
});

const getStoredTheme = (): ThemeConfig => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (isLegacyOrangeTheme(parsed)) return DEFAULT_THEME;
      return {
        ...DEFAULT_THEME,
        ...parsed,
        colors: { ...DEFAULT_THEME.colors, ...parsed.colors },
        fonts: { ...DEFAULT_THEME.fonts, ...parsed.fonts },
        buttons: {
          primary: sanitizeButtonRadius(parsed.buttons?.primary, DEFAULT_THEME.buttons.primary),
          secondary: sanitizeButtonRadius(parsed.buttons?.secondary, DEFAULT_THEME.buttons.secondary),
        },
        boxes: parsed.boxes ? { ...DEFAULT_THEME.boxes, ...parsed.boxes } : DEFAULT_THEME.boxes,
        background: parsed.background ? { ...DEFAULT_THEME.background, ...parsed.background } : DEFAULT_THEME.background,
      };
    }
  } catch (e) {
    console.error("Error reading stored theme from localStorage:", e);
  }
  return DEFAULT_THEME;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(getStoredTheme);
  const [loading, setLoading] = useState(() => {
    try {
      return !localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'layout_config'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as Partial<ThemeConfig>;
        if (!isLegacyOrangeTheme(data)) {
          const mergedTheme = {
            ...DEFAULT_THEME,
            ...data,
            fonts: { ...DEFAULT_THEME.fonts, ...data.fonts },
            buttons: {
              primary: sanitizeButtonRadius(data.buttons?.primary, DEFAULT_THEME.buttons.primary),
              secondary: sanitizeButtonRadius(data.buttons?.secondary, DEFAULT_THEME.buttons.secondary),
            },
            colors: { ...DEFAULT_THEME.colors, ...data.colors },
            boxes: data.boxes ? { ...DEFAULT_THEME.boxes, ...data.boxes } : DEFAULT_THEME.boxes,
          };
          setTheme(mergedTheme);
          try {
            localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(mergedTheme));
          } catch (e) {
            console.error("Error saving theme to localStorage:", e);
          }
        }
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching theme:", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    // Paleta oficial Hunter Club: Vermelho Fogo (#EC222C) + Rosa Pink Queimado (#C81143 / #9E1644) + Roxo (#49286E) + Laranja Chama (#F69315)
    root.style.setProperty('--primary-red', theme.colors.primary || '#EC222C');
    root.style.setProperty('--primary-glow', '#EC222C');
    root.style.setProperty('--neon-red', '#EC222C');
    root.style.setProperty('--neon-red-dark', '#9E1644');
    root.style.setProperty('--neon-red-bright', '#EC222C');
    root.style.setProperty('--neon-red-text', '#EC222C');
    root.style.setProperty('--neon-pink', '#C81143');
    root.style.setProperty('--neon-magenta', '#9E1644');
    root.style.setProperty('--neon-purple', '#49286E');
    root.style.setProperty('--neon-orange', '#F69315');
    root.style.setProperty('--neon-blue', '#9E1644');
    root.style.setProperty('--neon-blue-bright', '#C81143');
    root.style.setProperty('--neon-blue-title', '#EC222C');
    root.style.setProperty('--surface-navy', '#0c070b');

    root.style.setProperty('--bg-dark', theme.colors.backgroundPrimary);
    root.style.setProperty('--text-light', theme.colors.textPrimary);
    root.style.setProperty('--text-muted', theme.colors.textSecondary);
    root.style.setProperty('--text-gray', theme.colors.textSecondary);

    root.style.setProperty('--theme-color-primary', theme.colors.primary);
    root.style.setProperty('--theme-color-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-bg-primary', theme.colors.backgroundPrimary);
    root.style.setProperty('--theme-bg-secondary', theme.colors.backgroundSecondary);
    root.style.setProperty('--theme-text-primary', theme.colors.textPrimary);
    root.style.setProperty('--theme-text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--theme-color-lines', theme.colors.lines);

    // Apply typography: Montserrat Black (display), Barlow Condensed (subtitles/highlights), Plus Jakarta Sans (body)
    const displayFont = theme.fonts.h1?.family || "'Montserrat', sans-serif";
    const headingFont = theme.fonts.heading || "'Barlow Condensed', sans-serif";
    const bodyFont = theme.fonts.body?.family || "'Plus Jakarta Sans', sans-serif";
    root.style.setProperty('--font-alfa', displayFont);
    root.style.setProperty('--theme-font-heading', headingFont);
    root.style.setProperty('--theme-font-body', bodyFont);
    root.style.setProperty('--font-oswald', headingFont);
    root.style.setProperty('--font-barlow', bodyFont);
    root.style.setProperty('--theme-font-h1', theme.fonts?.h1?.family || displayFont);
    root.style.setProperty('--theme-font-h2', theme.fonts?.h2?.family || displayFont);
    root.style.setProperty('--theme-font-h3', theme.fonts?.h3?.family || headingFont);

    // Load Google Fonts dynamically (Montserrat Black, Barlow Condensed, Plus Jakarta Sans)
    try {
      const linkId = 'dynamic-google-fonts';
      let link = document.getElementById(linkId) as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      link.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,600;1,700;1,800&family=Montserrat:ital,wght@0,700;0,800;0,900;1,800;1,900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap';
    } catch (e) {
      console.error('Error loading dynamic fonts', e);
    }

    // Background type mapping
    root.style.setProperty('--theme-bg-type', theme.background.type);
    root.style.setProperty('--theme-bg-value', theme.background.value);

    // Apply Box styling
    if (theme.boxes) {
      root.style.setProperty('--theme-box-radius', theme.boxes.radius || '16px');
      root.style.setProperty('--theme-box-bg', theme.boxes.fillColor || '#0c070b');
      root.style.setProperty('--theme-box-border', theme.boxes.borderThickness === '0px' ? 'none' : `${theme.boxes.borderThickness} solid transparent`);
    }

    // Apply Button styling (square buttons with softly rounded corners)
    if (theme.buttons) {
      if (theme.buttons.primary) {
        const primaryRadius = theme.buttons.primary.radius && theme.buttons.primary.radius !== '9999px' ? theme.buttons.primary.radius : '10px';
        root.style.setProperty('--theme-btn-primary-radius', primaryRadius);
        root.style.setProperty('--theme-btn-primary-border', theme.buttons.primary.border || 'none');
        root.style.setProperty('--theme-btn-primary-bg', theme.buttons.primary.bg || theme.colors.primary);
        root.style.setProperty('--theme-btn-primary-text', theme.buttons.primary.text || '#ffffff');
        root.style.setProperty('--theme-btn-primary-hover-bg', theme.buttons.primary.hoverBg || '#C81143');
        root.style.setProperty('--theme-btn-primary-hover-text', theme.buttons.primary.hoverText || '#ffffff');
      }
      if (theme.buttons.secondary) {
        const secondaryRadius = theme.buttons.secondary.radius && theme.buttons.secondary.radius !== '9999px' ? theme.buttons.secondary.radius : '10px';
        root.style.setProperty('--theme-btn-secondary-radius', secondaryRadius);
        root.style.setProperty('--theme-btn-secondary-border', theme.buttons.secondary.border || '1.5px solid transparent');
        root.style.setProperty('--theme-btn-secondary-bg', theme.buttons.secondary.bg || 'transparent');
        root.style.setProperty('--theme-btn-secondary-text', theme.buttons.secondary.text || '#ffffff');
        root.style.setProperty('--theme-btn-secondary-hover-bg', theme.buttons.secondary.hoverBg || theme.colors.primary);
        root.style.setProperty('--theme-btn-secondary-hover-text', theme.buttons.secondary.hoverText || '#ffffff');
      }
    }

  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useThemeConfig = () => useContext(ThemeContext);
