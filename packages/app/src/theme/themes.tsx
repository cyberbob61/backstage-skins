import { createTranslationMessages } from '@backstage/frontend-plugin-api';
import { ThemeBlueprint, TranslationBlueprint } from '@backstage/plugin-app-react';
import { userSettingsTranslationRef } from '@backstage/plugin-user-settings/alpha';
import {
  UnifiedThemeProvider,
  createUnifiedTheme,
  genPageTheme,
  palettes,
} from '@backstage/theme';
import LightIcon from '@material-ui/icons/WbSunny';
import DarkIcon from '@material-ui/icons/Brightness2';
import SkinIcon from '@material-ui/icons/Palette';
import { Skin, skinCss, skins } from '../skins';

const colors = {
  light: {
    bg: '#f6f7f9', surface: '#ffffff', hover: '#f0f2f5', border: '#e4e7ec',
    text: '#14171f', text2: '#525c6f', accent: '#1f5eff', solid: '#14171f',
    solidText: '#ffffff', solidHover: '#2b3040',
  },
  dark: {
    bg: '#0d0f13', surface: '#15181e', hover: '#20242c', border: '#262b34',
    text: '#edeff3', text2: '#a9b1c0', accent: '#7ba4ff', solid: '#edeff3',
    solidText: '#14171f', solidHover: '#d3d7df',
  },
};

const pages = ['home', 'documentation', 'tool', 'service', 'website', 'library', 'other', 'app', 'apis', 'card'];

const createTheme = (mode: 'light' | 'dark', skin?: Skin) => {
  const s = skin?.colors;
  const c = s
    ? {
        bg: s.bg, surface: s.surface, hover: s['surface-2'], border: s.border, text: s.text, text2: s['text-2'],
        accent: s.accent, solid: s.solid, solidText: s['solid-text'], solidHover: s['solid-hover'],
      }
    : colors[mode];
  const radius = skin?.radius ?? 10;
  const control = Math.min(radius, 8);
  const flatPage = genPageTheme({
    colors: [c.bg, c.bg],
    shape: 'none',
    options: { fontColor: c.text },
  });
  const card = { boxShadow: 'none', border: `1px solid ${c.border}` };
  return createUnifiedTheme({
    fontFamily: skin?.font ?? "'Inter Variable', system-ui, sans-serif",
    defaultPageTheme: 'home',
    pageTheme: Object.fromEntries(pages.map(id => [id, flatPage])),
    palette: {
      ...palettes[mode],
      primary: { main: c.accent },
      secondary: { main: c.text2 },
      background: { default: c.bg, paper: c.surface },
      text: { primary: c.text, secondary: c.text2 },
      divider: c.border,
      border: c.border,
      link: c.accent,
      linkHover: c.accent,
      textContrast: c.text,
      textSubtle: c.text2,
      tabbar: { indicator: c.accent },
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          rounded: { borderRadius: radius },
          elevation1: card,
          elevation2: card,
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: control, boxShadow: 'none' },
          containedPrimary: {
            backgroundColor: c.solid,
            color: c.solidText,
            boxShadow: 'none',
            '&:hover': { backgroundColor: c.solidHover, boxShadow: 'none' },
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: Math.min(radius, 6), backgroundColor: c.hover, color: c.text2 } },
      },
      MuiCardHeader: { styleOverrides: { title: { fontSize: 14.5, fontWeight: 620 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', letterSpacing: 0 } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: control } } },
      BackstageHeader: {
        styleOverrides: {
          header: { boxShadow: 'none', backgroundImage: 'none', backgroundColor: c.bg },
          title: { color: c.text, fontSize: 24, fontWeight: 650 },
          subtitle: { color: c.text2 },
        },
      },
      BackstageTableHeader: {
        styleOverrides: {
          header: {
            borderTop: 'none',
            backgroundColor: c.surface,
            color: c.text2,
            textTransform: 'none',
            fontSize: 12,
          },
        },
      },
    },
  });
};

const light = createTheme('light');
const dark = createTheme('dark');

// Same names as the built-in themes, so these replace them.
const lightTheme = ThemeBlueprint.make({
  name: 'light',
  params: {
    theme: {
      id: 'light',
      title: 'Paper',
      variant: 'light',
      icon: <LightIcon />,
      Provider: ({ children }) => (
        <UnifiedThemeProvider theme={light} themeName="default">{children}</UnifiedThemeProvider>
      ),
    },
  },
});

const darkTheme = ThemeBlueprint.make({
  name: 'dark',
  params: {
    theme: {
      id: 'dark',
      title: 'Ink',
      variant: 'dark',
      icon: <DarkIcon />,
      Provider: ({ children }) => (
        <UnifiedThemeProvider theme={dark} themeName="default">{children}</UnifiedThemeProvider>
      ),
    },
  },
});

const skinThemes = skins.map(skin => {
  const theme = createTheme(skin.variant, skin);
  return ThemeBlueprint.make({
    name: skin.id,
    params: {
      theme: {
        id: skin.id,
        title: skin.title,
        variant: skin.variant,
        icon: <SkinIcon />,
        Provider: ({ children }) => (
          <UnifiedThemeProvider theme={theme} themeName={skin.id}>
            <style>{skinCss(skin)}</style>
            {children}
          </UnifiedThemeProvider>
        ),
      },
    },
  });
});

// The default pair goes first: "same as system" picks the first light or dark theme.
export const themes = [lightTheme, darkTheme, ...skinThemes];

// Settings takes the names of these two themes from its translations, not from the theme title.
export const themeNames = TranslationBlueprint.make({
  name: 'theme-names',
  params: {
    resource: createTranslationMessages({
      ref: userSettingsTranslationRef,
      messages: { 'themeToggle.names.light': 'Paper', 'themeToggle.names.dark': 'Ink' },
    }),
  },
});
