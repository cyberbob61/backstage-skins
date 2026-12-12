import { ThemeBlueprint } from '@backstage/plugin-app-react';
import {
  UnifiedThemeProvider,
  createUnifiedTheme,
  genPageTheme,
  palettes,
} from '@backstage/theme';
import LightIcon from '@material-ui/icons/WbSunny';
import DarkIcon from '@material-ui/icons/Brightness2';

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

const createTheme = (mode: 'light' | 'dark') => {
  const c = colors[mode];
  const flatPage = genPageTheme({
    colors: [c.bg, c.bg],
    shape: 'none',
    options: { fontColor: c.text },
  });
  const card = { boxShadow: 'none', border: `1px solid ${c.border}` };
  return createUnifiedTheme({
    fontFamily: "'Inter Variable', system-ui, sans-serif",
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
          rounded: { borderRadius: 10 },
          elevation1: card,
          elevation2: card,
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: 8, boxShadow: 'none' },
          containedPrimary: {
            backgroundColor: c.solid,
            color: c.solidText,
            boxShadow: 'none',
            '&:hover': { backgroundColor: c.solidHover, boxShadow: 'none' },
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: 6, backgroundColor: c.hover, color: c.text2 } },
      },
      MuiCardHeader: { styleOverrides: { title: { fontSize: 14.5, fontWeight: 620 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', letterSpacing: 0 } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 8 } } },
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
export const lightTheme = ThemeBlueprint.make({
  name: 'light',
  params: {
    theme: {
      id: 'light',
      title: 'Light',
      variant: 'light',
      icon: <LightIcon />,
      Provider: ({ children }) => (
        <UnifiedThemeProvider theme={light} themeName="portal">{children}</UnifiedThemeProvider>
      ),
    },
  },
});

export const darkTheme = ThemeBlueprint.make({
  name: 'dark',
  params: {
    theme: {
      id: 'dark',
      title: 'Dark',
      variant: 'dark',
      icon: <DarkIcon />,
      Provider: ({ children }) => (
        <UnifiedThemeProvider theme={dark} themeName="portal">{children}</UnifiedThemeProvider>
      ),
    },
  },
});
