import { useEffect, useState } from 'react';
import { appThemeApiRef, useApi } from '@backstage/frontend-plugin-api';

/** Each value becomes a --px-<name> CSS variable and also feeds Material UI. */
type Colors = Record<
  | 'bg' | 'surface' | 'surface-2' | 'hover' | 'border' | 'border-strong' | 'text' | 'text-2' | 'text-3'
  | 'accent' | 'accent-soft' | 'solid' | 'solid-text' | 'solid-hover'
  | 'green' | 'green-soft' | 'amber' | 'amber-soft' | 'red' | 'red-soft'
  | 'blue' | 'blue-soft' | 'violet' | 'violet-soft' | 'teal' | 'teal-soft',
  string
>;
export type Frame = 'sidebar' | 'boards' | 'status' | 'retro' | 'desktop' | 'cluster';
export type Skin = {
  id: string;
  title: string;
  variant: 'light' | 'dark';
  frame: Frame;
  font: string;
  radius: number;
  colors: Colors;
};

const segoe = "'Segoe UI', 'Selawik', 'Open Sans', system-ui, sans-serif";
const lightTones = {
  green: '#1d7a34', 'green-soft': '#e2f4e4',
  amber: '#8a5800', 'amber-soft': '#fdf0d2',
  red: '#b3261e', 'red-soft': '#fbe6e4',
  blue: '#1a5fb4', 'blue-soft': '#e2eefb',
  violet: '#6a3fb0', 'violet-soft': '#efe8fa',
  teal: '#0b6f7a', 'teal-soft': '#dff2f4',
};

const baseSkins: Skin[] = [
  {
    id: 'boards',
    title: 'Boards',
    variant: 'dark',
    frame: 'boards',
    font: "'Inter Variable', system-ui, sans-serif",
    radius: 3,
    colors: {
      bg: '#101116', surface: '#181b1f', 'surface-2': '#24272e', hover: '#1f2329', border: '#2b2f36', 'border-strong': '#3c424b',
      text: '#dcdde2', 'text-2': '#a6a9b3', 'text-3': '#8b8f9a', accent: '#78a5ff', 'accent-soft': '#1c2a48',
      solid: '#3a6bd0', 'solid-text': '#ffffff', 'solid-hover': '#4c7de2',
      green: '#73bf69', 'green-soft': '#1b2e1f', amber: '#ff9f43', 'amber-soft': '#35260f', red: '#ff6b7a', 'red-soft': '#3a1a20',
      blue: '#78a5ff', 'blue-soft': '#1c2a48', violet: '#c08ae0', 'violet-soft': '#2c2038', teal: '#5fc9cf', 'teal-soft': '#142c2f',
    },
  },
  {
    id: 'status',
    title: 'Status',
    variant: 'light',
    frame: 'status',
    font: 'Verdana, Arial, Helvetica, sans-serif',
    radius: 0,
    colors: {
      bg: '#ffffff', surface: '#f3f4ef', 'surface-2': '#dfe2da', hover: '#e6e9e0', border: '#b9beb2', 'border-strong': '#8d9388',
      text: '#101210', 'text-2': '#3f453e', 'text-3': '#586056', accent: '#0f3fa0', 'accent-soft': '#dde6f7',
      solid: '#2c332c', 'solid-text': '#ffffff', 'solid-hover': '#465046',
      ...lightTones,
    },
  },
  {
    id: 'cluster',
    title: 'Cluster',
    variant: 'light',
    frame: 'cluster',
    font: "'Roboto Variable', Roboto, system-ui, sans-serif",
    radius: 4,
    colors: {
      bg: '#f2f4f6', surface: '#ffffff', 'surface-2': '#e9ecef', hover: '#f4f7fc', border: '#dde1e6', 'border-strong': '#b4bbc4',
      text: '#1f2328', 'text-2': '#4d555f', 'text-3': '#626b76', accent: '#2459c4', 'accent-soft': '#e1eafb',
      solid: '#2f66d8', 'solid-text': '#ffffff', 'solid-hover': '#2555ba',
      ...lightTones,
    },
  },
  {
    id: 'meadow',
    title: 'Meadow',
    variant: 'light',
    frame: 'retro',
    font: 'Tahoma, Verdana, sans-serif',
    radius: 3,
    colors: {
      bg: '#ffffff', surface: '#ffffff', 'surface-2': '#ece9d8', hover: '#eef3fd', border: '#c9c6b4', 'border-strong': '#8fa6c9',
      text: '#14171f', 'text-2': '#4a4f5c', 'text-3': '#61677a', accent: '#1349b8', 'accent-soft': '#dfe8fb',
      solid: '#2a63cf', 'solid-text': '#ffffff', 'solid-hover': '#3a76e6',
      ...lightTones,
    },
  },
  {
    id: 'aurora',
    title: 'Aurora',
    variant: 'light',
    frame: 'retro',
    font: segoe,
    radius: 4,
    colors: {
      bg: '#f7fafb', surface: '#ffffff', 'surface-2': '#e6eef2', hover: '#eaf5f9', border: '#cfdbe1', 'border-strong': '#9fb4bf',
      text: '#12202a', 'text-2': '#455a66', 'text-3': '#5b707c', accent: '#0a6079', 'accent-soft': '#d9eef4',
      solid: '#1d5467', 'solid-text': '#ffffff', 'solid-hover': '#2a6d84',
      ...lightTones,
    },
  },
  {
    id: 'crystal',
    title: 'Crystal',
    variant: 'light',
    frame: 'retro',
    font: segoe,
    radius: 3,
    colors: {
      bg: '#ffffff', surface: '#ffffff', 'surface-2': '#e9f0f7', hover: '#eaf3fd', border: '#d3dee9', 'border-strong': '#a3b8cd',
      text: '#152030', 'text-2': '#46566a', 'text-3': '#5d6d82', accent: '#0a5cb0', 'accent-soft': '#dcebfb',
      solid: '#2d6cad', 'solid-text': '#ffffff', 'solid-hover': '#3c80c6',
      ...lightTones,
    },
  },
];

const crystal = baseSkins[baseSkins.length - 1];
export const skins: Skin[] = [...baseSkins, { ...crystal, id: 'crystal-desktop', title: 'Crystal desktop', frame: 'desktop' }];

export const skinCss = (skin: Skin) =>
  `body[data-theme-name='${skin.id}'][data-theme-mode] {
    --px-font: ${skin.font}; --px-radius: ${skin.radius}px; --px-shadow: none;
    ${[1, 2, 3, 4, 5, 6].map(n => `--bui-radius-${n}: ${skin.radius}px;`).join(' ')}
    ${Object.entries(skin.colors).map(([name, value]) => `--px-${name}: ${value};`).join(' ')}
  }`;

/** The active skin, or undefined for the default light and dark look. */
export const useSkin = () => {
  const api = useApi(appThemeApiRef);
  const [id, setId] = useState(api.getActiveThemeId());
  useEffect(() => {
    const subscription = api.activeThemeId$().subscribe(setId);
    return () => subscription.unsubscribe();
  }, [api]);
  return skins.find(s => s.id === id);
};
